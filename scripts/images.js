#!/usr/bin/env node
/**
 * Build-time responsive image generation.
 *
 * The site is a static export, so there is no image server to do this at
 * request time. Instead every source image under public/media is transcoded
 * into a small ladder of widths in both AVIF and WebP, and `<SmartImage>`
 * emits a matching `srcset`. A phone then downloads a 400px file instead of a
 * 1000px one, which is the single biggest LCP win available here.
 *
 * Design rules:
 *   - the original file is never modified or deleted; slots stay intact
 *   - output is content-addressed by width only (`name-400.webp`), so a CMS
 *     upload keeps the same URL shape
 *   - AVIF first in the source list, WebP second, original as the fallback
 *   - a missing source is skipped quietly: empty media slots are intentional
 *   - `sharp` is optional. If it is unavailable the step is skipped and the
 *     site still builds and works, just without the extra formats.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const MEDIA = path.join(ROOT, 'public', 'media');

/* Widths that match the real layout: a card is ~360px on a phone, ~420px in
   the 3-up desktop grid, and a hero tile is ~250px. 1200 covers full-bleed. */
const WIDTHS = [400, 640, 900, 1200];
const SOURCE_EXT = new Set(['.webp', '.jpg', '.jpeg', '.png']);

let sharp;
try {
  sharp = require('sharp');
} catch {
  console.log('\n  · sharp not installed — skipping responsive images (site still builds)');
  process.exit(0);
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (SOURCE_EXT.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

async function main() {
  const files = walk(MEDIA);
  let written = 0;
  let skipped = 0;
  /* src -> { widths, width, height }. The component reads this instead of
     guessing, because guessing produced candidates for files that were never
     written (a 168px logo advertised a 1200px variant). */
  const manifest = {};

  for (const file of files) {
    /* Do not re-process our own output. */
    if (/-\d{3,4}\.(webp|avif)$/.test(file)) continue;

    const base = file.replace(/\.[^.]+$/, '');
    const meta = await sharp(file).metadata();
    if (!meta.width) continue;

    /* Only emit widths meaningfully smaller than the source. Upscaling an
       image to hit a ladder point would make it heavier and softer. */
    const targets = WIDTHS.filter((width) => width <= meta.width * 1.05);

    manifest[`/media/${path.relative(MEDIA, file).split(path.sep).join('/')}`] = {
      width: meta.width,
      height: meta.height,
      widths: targets,
    };

    for (const width of targets) {
      const webp = `${base}-${width}.webp`;
      const avif = `${base}-${width}.avif`;

      if (!fs.existsSync(webp)) {
        await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(webp);
        written++;
      } else {
        skipped++;
      }

      if (!fs.existsSync(avif)) {
        await sharp(file)
          .resize({ width, withoutEnlargement: true })
          .avif({ quality: 55, effort: 4 })
          .toFile(avif);
        written++;
      }
    }
  }

  const manifestPath = path.join(ROOT, 'lib', 'image-manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(
    `\n  ✓ responsive images — ${written} written, ${skipped} already present, ${files.length} source(s), ${Object.keys(manifest).length} in manifest`
  );
}

main().catch((error) => {
  /* A failed optimisation must never fail the deploy: the originals are still
     valid and every tag has a working plain `src`. */
  console.error('  ! responsive images failed, continuing with originals:', error.message);
});
