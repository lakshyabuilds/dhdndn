#!/usr/bin/env node
/**
 * Static QA against the built export.
 *
 * Structural assertions only — there is no browser in this environment, so
 * nothing here claims to have verified pixels. These are the checks that
 * caught real regressions: images pointing at files that do not exist, a
 * Play button with no video, nav anchors with no target.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const HTML = path.join(ROOT, 'out', 'index.html');

if (!fs.existsSync(HTML)) {
  console.error('✗ out/index.html not found — run `npm run build`');
  process.exit(1);
}

const html = fs.readFileSync(HTML, 'utf8');
const kb = (Buffer.byteLength(html) / 1024).toFixed(1);

const readCollection = (folder) => {
  const dir = path.join(ROOT, 'content', folder);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
};

const settings = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/settings/site.json'), 'utf8'));
const portfolio = readCollection('portfolio').filter((p) => p.published !== false);
const pricing = readCollection('pricing').filter((p) => p.published !== false);
const faqs = readCollection('faqs').filter((p) => p.published !== false);
const sections = readCollection('sections');

let passed = 0;
const failed = [];
const check = (name, ok, detail = '') => (ok ? passed++ : failed.push(`${name}${detail ? ` — ${detail}` : ''}`));
const count = (re) => (html.match(re) ?? []).length;

/* ------------------------------------------------------------- structure */
check('lang attribute', /<html[^>]+lang="en"/.test(html));
check('exactly one h1', count(/<h1[\s>]/g) === 1, `found ${count(/<h1[\s>]/g)}`);
check('skip link', html.includes('Skip to content'));
check('main landmark', html.includes('id="main"'));
check('viewport meta', html.includes('name="viewport"'));

/* ------------------------------------------------------------------- seo */
check('canonical', /rel="canonical"/.test(html));
check('og:title', /property="og:title"/.test(html));
check('description', /name="description"/.test(html));
check('JSON-LD', html.includes('application/ld+json'));
check('no invented aggregateRating', !html.includes('aggregateRating'));

/* ------------------------------------------------------------------ hero */
check('hero section', html.includes('id="top"'));
const tiles = Array.isArray(settings.heroCollage) ? settings.heroCollage : [];
check('hero collage configured', tiles.length > 0, 'no tiles');
check('every hero tile rendered', tiles.every((t) => html.includes(t)), 'tile missing from HTML');

/* --------------------------------------------------------------- sections */
for (const section of sections) {
  if (section.enabled === false) {
    check(`disabled section hidden: ${section.key}`, !html.includes(`id="${section.key}"`));
  }
}

const renderedIds = [...html.matchAll(/id="([a-z-]+)"/g)].map((m) => m[1]);
const navBroken = (settings.navLinks ?? []).filter(
  (link) => link.href.startsWith('#') && !renderedIds.includes(link.href.slice(1))
);
check('every nav anchor resolves', navBroken.length === 0, navBroken.map((l) => l.href).join(', '));

/* -------------------------------------------------------------- portfolio */
check('portfolio renders', html.includes('id="work"'));
for (const item of portfolio.slice(0, 6)) {
  check(`portfolio card: ${item.title}`, html.includes(item.title));
}

/* A card may only offer Play when a real source exists. */
const claimsVideo = portfolio.filter((p) => p.videoUrl && p.videoUrl.trim());
if (claimsVideo.length === 0) {
  check('no Play button without a video source', !html.includes('aria-label="Play '));
}

/* ---------------------------------------------------------------- pricing */
check('pricing renders', pricing.length === 0 || html.includes('id="pricing"'));
for (const plan of pricing) {
  check(`pricing card: ${plan.name}`, html.includes(plan.name));
}

/* -------------------------------------------------------------------- faq */
check('faq renders', faqs.length === 0 || html.includes('id="faq"'));
for (const item of faqs.slice(0, 3)) {
  check(`faq question present: ${item.question.slice(0, 32)}`, html.includes(item.question.slice(0, 40)));
}
check('faq uses aria-expanded', html.includes('aria-expanded'));

/* ---------------------------------------------------------------- contact */
check('contact form', html.includes(`id="contact"`) && html.includes('<form'));
check('form has labelled fields', count(/<label/g) >= 3);
check('form has a live region', html.includes('aria-live'));

/* ----------------------------------------------------------------- images */
const imgs = html.match(/<img\b[^>]*>/g) ?? [];
check('page has images', imgs.length > 0, `${imgs.length}`);
check('every image has alt', imgs.every((tag) => /\balt=/.test(tag)), 'some without alt');

const localSrc = imgs
  .map((tag) => (tag.match(/src="(\/(?:media|uploads)\/[^"]+)"/) ?? [])[1])
  .filter(Boolean);
const missing = [...new Set(localSrc)].filter((src) => !fs.existsSync(path.join(ROOT, 'public', src)));
check('every local image exists on disk', missing.length === 0, missing.slice(0, 3).join(', '));

/* ------------------------------------------------------------------ css */
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.css')) out.push(fs.readFileSync(full, 'utf8'));
  }
  return out;
}
const css = walk(path.join(ROOT, 'out', '_next', 'static')).join('\n');
check('ticker animation ships', css.includes('ticker'));
check('reduced motion honoured', css.includes('prefers-reduced-motion'));
check('scroll snap ships', css.includes('scroll-snap'));

/* --------------------------------------------------------------- budget */
check('homepage HTML under 320 KB', Number(kb) < 320, `${kb} KB`);

/* ---------------------------------------------------------------- report */
console.log('');
if (failed.length > 0) {
  for (const f of failed) console.error(`  ✗ ${f}`);
  console.error(`\n✗ ${passed}/${passed + failed.length} checks passed`);
  process.exit(1);
}
console.log(`✓ QA passed — ${passed} checks, homepage HTML ${kb} KB`);
