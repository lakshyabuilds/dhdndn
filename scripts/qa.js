#!/usr/bin/env node
/**
 * Static QA against the built export.
 *
 * These checks are structural, not visual: they read `out/index.html` and
 * assert the things that kept breaking — a hero with no imagery, a section that
 * renders empty, images with no alt, a page that spends its whole budget on
 * markup. There is no browser in this environment, so nothing here claims to
 * have verified pixels.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const HTML_PATH = path.join(ROOT, 'out', 'index.html');

let passed = 0;
const failures = [];

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1;
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
  }
}

if (!fs.existsSync(HTML_PATH)) {
  console.error('✗ out/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

const html = fs.readFileSync(HTML_PATH, 'utf8');
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);

const home = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'home.json'), 'utf8'));
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'site.json'), 'utf8'));

const count = (pattern) => (html.match(pattern) ?? []).length;
const has = (needle) => html.includes(needle);

/* -------------------------------------------------------------- structure */

check('page has a lang attribute', /<html[^>]+lang="en"/.test(html));
check('exactly one h1', count(/<h1[\s>]/g) === 1, `found ${count(/<h1[\s>]/g)}`);
check('has a main landmark', has('id="main"'));
check('has a skip link', has('Skip to content'));
check('has a viewport meta', has('name="viewport"'));
check('theme colour is set', has('#08080a') || has('#08080A'));

/* ------------------------------------------------------------------ seo */

check('has a canonical link', /rel="canonical"/.test(html));
check('has an og:title', /property="og:title"/.test(html));
check('has an og:image or none is configured', /property="og:image"/.test(html) || !site.ogImage);
check('has a description', /name="description"/.test(html));
check('has JSON-LD', has('application/ld+json'));
check('declares no fake aggregateRating', !has('aggregateRating'));

/* ------------------------------------------------------- the hero mosaic */

const strip = Array.isArray(home.hero?.strip) ? home.hero.strip : [];
check('hero wall is configured', strip.length > 0, 'no tiles in content/home.json');
if (strip.length > 0) {
  const heroStart = html.indexOf('id="top"');
  const heroEnd = html.indexOf('id="work"');
  const hero = heroStart >= 0 && heroEnd > heroStart ? html.slice(heroStart, heroEnd) : '';

  check('hero section renders', hero.length > 0);
  check(
    'hero shows every configured tile',
    strip.every((tile) => hero.includes(tile.image)),
    'some tile images are missing from the rendered hero'
  );
  check('hero has its scrim layers', (hero.match(/bg-ink\/50/g) ?? []).length >= 1);
  check('hero has a single primary CTA', (hero.match(/bg-banana/g) ?? []).length >= 1);
  check(
    'first hero image is not lazy',
    !/loading="lazy"[^>]*\/uploads\/w/.test(hero) || hero.indexOf('loading="lazy"') > hero.indexOf(strip[0].image),
    'the first tile should load eagerly'
  );
}

/* ------------------------------------------------------------ the work */

const projectFiles = fs
  .readdirSync(path.join(ROOT, 'content', 'projects'))
  .filter((file) => file.endsWith('.json'));
const projects = projectFiles
  .map((file) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'projects', file), 'utf8')))
  .filter((project) => project.published !== false && project.title);

check('at least one published project', projects.length > 0);
check('work section renders', has('id="work"'));

for (const project of projects.slice(0, 9)) {
  check(
    `work card present: ${project.title}`,
    has(project.title),
    'title missing from rendered HTML'
  );
  if (project.thumbnail) {
    check(`work thumbnail present: ${project.title}`, has(project.thumbnail));
  }
}

/* No fabricated proof: an empty campaignResults list must render no badge. */
const withResults = projects.filter((project) => (project.campaignResults ?? []).length > 0);
const emptyProjects = projects.filter((project) => (project.campaignResults ?? []).length === 0);
if (withResults.length === 0 && emptyProjects.length > 0) {
  check('no result badge without real numbers', !has('badge-metric'));
}

/* Empty client must not leak a stray label. */
if (projects.every((project) => !project.client)) {
  check('no fabricated client names', !/class="[^"]*">\s*Client\s*</.test(html));
}

/* ------------------------------------------------- honest empty sections */

/* A results section must not render when there are no confirmed numbers. */
const hasResults = Array.isArray(home.results?.metrics) && home.results.metrics.length > 0;
if (!hasResults && !home.results?.headlineMetric?.value) {
  check('results section hidden without data', !has('id="results"'));
}

/* Testimonials with no entries must not render an empty rail. */
const testimonialDir = path.join(ROOT, 'content', 'testimonials');
const testimonials = fs.existsSync(testimonialDir)
  ? fs
      .readdirSync(testimonialDir)
      .filter((file) => file.endsWith('.json'))
      .map((file) => JSON.parse(fs.readFileSync(path.join(testimonialDir, file), 'utf8')))
      .filter((item) => item.published !== false && (item.quote || item.screenshot || item.videoUrl))
  : [];
if (testimonials.length === 0) {
  check('testimonials section hidden without entries', !has('id="testimonials"'));
}

/* ---------------------------------------------------------------- images */

const imgs = html.match(/<img\b[^>]*>/g) ?? [];
check('page has images', imgs.length > 0);
const missingAlt = imgs.filter((tag) => !/\balt=/.test(tag));
check('every image declares alt', missingAlt.length === 0, `${missingAlt.length} without alt`);

const localSrcs = imgs
  .map((tag) => (tag.match(/src="(\/uploads\/[^"]+)"/) ?? [])[1])
  .filter(Boolean);
const missingFiles = localSrcs.filter((src) => !fs.existsSync(path.join(ROOT, 'public', src)));
check(
  'every local image exists on disk',
  missingFiles.length === 0,
  missingFiles.slice(0, 3).join(', ')
);

/* ------------------------------------------------------------------ nav */

const sectionIds = [...html.matchAll(/<section[^>]+id="([^"]+)"/g)].map((match) => match[1]);
const navLinks = Array.isArray(site.navLinks) ? site.navLinks : [];
const brokenAnchors = navLinks.filter(
  (link) => link.href.startsWith('#') && !sectionIds.includes(link.href.slice(1))
);
check(
  'every nav anchor has a section',
  brokenAnchors.length === 0,
  brokenAnchors.map((link) => link.href).join(', ')
);

/* -------------------------------------------------------------- budget */

const budgetKb = 320;
check(`homepage HTML under ${budgetKb} KB`, Number(kb) < budgetKb, `${kb} KB`);

/* ------------------------------------------------------------- motion */

/* Turbopack emits CSS under _next/static/chunks; webpack used .../css.
   Walk the static tree rather than assuming either layout. */
function collectCss(dir) {
  const found = [];
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...collectCss(full));
    else if (entry.name.endsWith('.css')) found.push(fs.readFileSync(full, 'utf8'));
  }
  return found;
}

const cssFiles = collectCss(path.join(ROOT, 'out', '_next', 'static')).join('\n');

check('mosaic drift animation ships', cssFiles.includes('mosaic-drift-a'));
check('reduced motion is respected', cssFiles.includes('prefers-reduced-motion'));
check('reveal transitions ship', cssFiles.includes('[data-reveal]'));

/* -------------------------------------------------------------- report */

console.log('');
if (failures.length > 0) {
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  console.error(`\n✗ ${passed}/${passed + failures.length} checks passed`);
  process.exit(1);
}

const external = (html.match(/href="https?:\/\//g) ?? []).length;
console.log(`✓ QA passed — homepage HTML ${kb} KB, ${external} external link(s), ${passed} checks`);
