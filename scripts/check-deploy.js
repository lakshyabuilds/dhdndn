#!/usr/bin/env node
/**
 * Deployment sanity check.
 *
 * Vercel's build failed once with NEXT_NO_ROUTES_MANIFEST: vercel.json declared
 * `framework: "nextjs"` while next.config.js uses `output: 'export'`, so the
 * Next adapter looked for `.next/routes-manifest.json` inside the static output
 * directory. The build itself was fine; only the host config was wrong.
 *
 * This asserts the three files that decide how both hosts treat the project are
 * consistent with a static export, and that the export actually exists.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const exists = (file) => fs.existsSync(path.join(ROOT, file));

let passed = 0;
const failed = [];
const check = (name, ok, detail = '') => (ok ? passed++ : failed.push(`${name}${detail ? ` — ${detail}` : ''}`));

/* ---------------------------------------------------------- next.config */
check('next.config.js exists', exists('next.config.js'));
const nextConfig = read('next.config.js');
const isStaticExport = /output:\s*['"]export['"]/.test(nextConfig);
check('next.config uses output: "export"', isStaticExport);

/* The two hosts must agree with that mode. */
if (isStaticExport) {
  check('vercel.json exists', exists('vercel.json'));
  check('netlify.toml exists', exists('netlify.toml'));

  if (exists('vercel.json')) {
    const vercel = JSON.parse(read('vercel.json'));
    check(
      'vercel.json does not force the Next.js adapter',
      vercel.framework === null || vercel.framework === undefined,
      `framework is ${JSON.stringify(vercel.framework)} — the nextjs preset looks for a routes-manifest the export does not contain`
    );
    check('vercel outputDirectory is out', vercel.outputDirectory === 'out', String(vercel.outputDirectory));
    check('vercel buildCommand runs the build', /npm run build/.test(vercel.buildCommand ?? ''));
  }

  if (exists('netlify.toml')) {
    const netlify = read('netlify.toml');
    check('netlify publish dir is out', /publish\s*=\s*"out"/.test(netlify));
    check('netlify build runs the build', /command\s*=\s*"npm run build"/.test(netlify));
    check(
      'netlify skips the Next.js plugin',
      /NETLIFY_NEXT_PLUGIN_SKIP\s*=\s*"true"/.test(netlify),
      'without it Netlify expects server functions and has nothing to serve'
    );
  }
}

/* ------------------------------------------------------------- the export */
const outDir = path.join(ROOT, 'out');
const built = fs.existsSync(outDir) && fs.existsSync(path.join(outDir, 'index.html'));

if (built) {
  check('export contains index.html', true);
  check('export contains 404.html', fs.existsSync(path.join(outDir, '404.html')));
  check('export contains _next assets', fs.existsSync(path.join(outDir, '_next')));
  check('export contains media', fs.existsSync(path.join(outDir, 'media')));

  /* The exact symptom of the Vercel failure: a host expecting a Next.js
     server build inside the publish directory. */
  check(
    'publish dir is not a Next server build',
    !fs.existsSync(path.join(outDir, 'routes-manifest.json')),
    'out/ should be static HTML, not .next'
  );
} else {
  console.warn('  ! out/ not built yet — run `npm run build` before deploying');
}

/* --------------------------------------------------------------- secrets */
if (exists('.env.example')) {
  const env = read('.env.example');
  check('.env.example documents the contact endpoint', env.includes('NEXT_PUBLIC_CONTACT_ENDPOINT'));
  check('.env.example hides no real secret', !/sk_live|api[_-]?key\s*=\s*\S{12,}/i.test(env));
}

console.log('');
if (failed.length > 0) {
  for (const f of failed) console.error(`  ✗ ${f}`);
  console.error(`\n✗ ${passed}/${passed + failed.length} deployment checks passed`);
  process.exit(1);
}
console.log(`✓ Deploy config valid — ${passed} checks, static export consistent across Vercel and Netlify`);
