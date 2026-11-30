#!/usr/bin/env node
/**
 * Deployment contract check.
 *
 * History of this bug, because the obvious fixes do not work:
 *
 *   1. vercel.json set framework:"nextjs" AND outputDirectory:"out".
 *      With the Next.js preset, Vercel reads routes-manifest.json from the
 *      output directory, and a static export writes that to .next/, not out/.
 *      → NEXT_NO_ROUTES_MANIFEST after a perfectly good build.
 *
 *   2. framework:null with outputDirectory:"out" still FAILS. Vercel detects
 *      the framework from package.json regardless of the preset, so the Next
 *      builder still looks inside out/.
 *
 *   3. The fix: do not set outputDirectory at all. The Next.js preset finds
 *      .next/ itself, sees output:'export' in next.config, and serves out/ as
 *      static files. Verified against other projects' resolution of the same
 *      error.
 *
 * Therefore the rule this script enforces is narrow and absolute:
 *   vercel.json must NOT contain outputDirectory, and must not force a preset.
 *
 * project settings can still override this — a manual "Output Directory" in
 * the Vercel dashboard reintroduces the bug at the project level. That cannot
 * be checked from the repository; it is noted in the README.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const exists = (file) => fs.existsSync(path.join(ROOT, file));

let passed = 0;
const failed = [];
const check = (name, ok, detail = '') =>
  ok ? passed++ : failed.push(`${name}${detail ? ` — ${detail}` : ''}`);

/* ------------------------------------------------------------ next.config */
check('next.config.js exists', exists('next.config.js'));
const nextConfig = read('next.config.js');
const isStaticExport = /output:\s*['"]export['"]/.test(nextConfig);
check('next.config uses output: "export"', isStaticExport);

/* ---------------------------------------------------------------- vercel */
check('vercel.json exists', exists('vercel.json'));

if (exists('vercel.json')) {
  let vercel = null;
  try {
    vercel = JSON.parse(read('vercel.json'));
  } catch (error) {
    failed.push(`vercel.json is not valid JSON — ${error.message}`);
  }

  if (vercel) {
    /* The single most important assertion in this file. */
    check(
      'vercel.json does not set outputDirectory',
      !('outputDirectory' in vercel),
      `outputDirectory is ${JSON.stringify(vercel.outputDirectory)} — with the Next.js preset Vercel reads routes-manifest.json from there and a static export does not write it. Remove the key entirely; do not set it to "out", ".next" or null.`
    );

    check(
      'vercel.json does not force a framework preset',
      vercel.framework === undefined,
      `framework is ${JSON.stringify(vercel.framework)} — Vercel detects Next.js from package.json anyway, so a preset only adds a contract to break`
    );

    check(
      'vercel buildCommand runs the build',
      /npm run build/.test(vercel.buildCommand ?? '')
    );
  }
}

/* --------------------------------------------------------------- netlify */
check('netlify.toml exists', exists('netlify.toml'));

if (exists('netlify.toml')) {
  const netlify = read('netlify.toml');
  check('netlify publish dir is out', /publish\s*=\s*"out"/.test(netlify));
  check('netlify build runs the build', /command\s*=\s*"npm run build"/.test(netlify));
  /* Netlify is the opposite of Vercel here: it needs to be told explicitly to
     skip its Next.js plugin, or it expects server functions. */
  check(
    'netlify skips the Next.js plugin',
    /NETLIFY_NEXT_PLUGIN_SKIP\s*=\s*"true"/.test(netlify),
    'without it Netlify expects a server runtime the export does not have'
  );
}

/* ------------------------------------------------------------- the export */
const outDir = path.join(ROOT, 'out');
const built = fs.existsSync(outDir) && fs.existsSync(path.join(outDir, 'index.html'));

if (built) {
  check('export contains index.html', true);
  check('export contains 404.html', fs.existsSync(path.join(outDir, '404.html')));
  check('export contains _next assets', fs.existsSync(path.join(outDir, '_next')));
  check('export contains media', fs.existsSync(path.join(outDir, 'media')));
  check(
    'publish dir is static HTML, not a server build',
    !fs.existsSync(path.join(outDir, 'routes-manifest.json')),
    'out/ must not contain routes-manifest.json'
  );
  /* Next writes the manifest it needs into .next/. Confirm the build is the
     kind the Next.js preset expects to find. */
  check(
    '.next contains the routes manifest the preset reads',
    fs.existsSync(path.join(ROOT, '.next', 'routes-manifest.json')),
    'rebuild — the preset looks for this, not one in out/'
  );
} else {
  console.warn('  ! out/ not built yet — run `npm run build` before deploying');
}

/* ---------------------------------------------------------------- secrets */
if (exists('.env.example')) {
  const env = read('.env.example');
  check('.env.example documents the contact endpoint', env.includes('NEXT_PUBLIC_CONTACT_ENDPOINT'));
  check('.env.example holds no real secret', !/sk_live|api[_-]?key\s*=\s*\S{12,}/i.test(env));
}

console.log('');
if (failed.length > 0) {
  for (const f of failed) console.error(`  ✗ ${f}`);
  console.error(`\n✗ ${passed}/${passed + failed.length} deployment checks passed`);
  process.exit(1);
}
console.log(`✓ Deploy contract valid — ${passed} checks`);
console.log('  vercel: no outputDirectory, no forced preset → preset finds .next/ and serves out/');
console.log('  netlify: publish out/, Next plugin skipped');
