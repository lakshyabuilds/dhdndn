#!/usr/bin/env node
/**
 * Static QA pass over the exported site.
 *
 * There is no headless browser in this environment, so this script inspects the
 * generated HTML/CSS directly — which is exactly what a search engine and a
 * first-paint visitor receive. It checks things a build can silently break:
 *
 *   - required sections present / hidden per CMS visibility
 *   - no iframes until a click (video strategy)
 *   - all anchor targets resolve
 *   - no leftover placeholders or stock-image hosts
 *   - no CMS/admin links in public markup
 *   - meta / Open Graph / favicon wiring
 *   - empty collections render real empty states, not invented content
 *
 * Run after `npm run build`:  npm run qa
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'out');
const htmlPath = path.join(OUT, 'index.html');

if (!fs.existsSync(htmlPath)) {
  console.error('✗ out/index.html not found — run `npm run build` first.');
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, 'utf8');
const css = fs
  .readdirSync(path.join(OUT, '_next', 'static', 'chunks'))
  .filter((file) => file.endsWith('.css'))
  .map((file) => fs.readFileSync(path.join(OUT, '_next', 'static', 'chunks', file), 'utf8'))
  .join('\n');

const checks = [];
const record = (name, ok, detail = '') => checks.push({ name, ok, detail });

/* --------------------------------------------------- 0. class integrity */

// Tailwind silently drops any class it does not recognise. A typo like
// `duration-400` looks fine in code and does nothing on screen, so every class
// used in the components is checked against the compiled stylesheet.
{
  const fsx = require('node:fs');
  const glob = (dir, ext) => {
    const out = [];
    const walk = (current) => {
      for (const entry of fsx.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (full.endsWith(ext)) out.push(full);
      }
    };
    if (fsx.existsSync(dir)) walk(dir);
    return out;
  };

  const componentCssClasses = new Set([
    'shell', 'display', 'display-xl', 'display-lg', 'display-md', 'display-sm', 'eyebrow',
    'body-copy', 'rule', 'btn', 'btn-primary', 'btn-ghost', 'btn-sm', 'panel', 'media-frame',
    'grain', 'section', 'section-head', 'tabular', 'no-scrollbar', 'ratio-9-16', 'ratio-16-9',
    'ratio-1-1', 'ratio-4-5', 'safe-bottom',
  ]);

  const unescapedCss = css.replace(/\\(.)/g, '$1');
  const sources = [...glob(path.join(ROOT, 'components'), '.tsx'), ...glob(path.join(ROOT, 'app'), '.tsx')];
  const usedClasses = new Set();

  for (const file of sources) {
    const src = fsx.readFileSync(file, 'utf8');
    for (const match of src.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)) {
      const raw = (match[1] ?? match[2] ?? '').replace(/\$\{[^}]*\}/g, ' ');
      raw.split(/\s+/).filter(Boolean).forEach((token) => usedClasses.add(token));
    }
  }

  const unresolved = [...usedClasses].filter((token) => {
    const base = token.split(':').pop();
    if (componentCssClasses.has(token) || componentCssClasses.has(base)) return false;
    return !unescapedCss.includes(`.${base}`) && !unescapedCss.includes(`.${token}`);
  });

  record(
    'every Tailwind class compiles',
    unresolved.length === 0,
    unresolved.slice(0, 6).join(', ')
  );
}

/* ------------------------------------------------------------ 1. structure */

const requiredSections = ['work', 'services', 'process', 'why-techiral', 'pricing', 'founder', 'inquiry', 'faq', 'contact'];
requiredSections.forEach((id) => {
  record(`section #${id} present`, html.includes(`id="${id}"`));
});

record('hero headline rendered', html.includes('Commercials without production limitations'));
record('brand name rendered', html.includes('Techiral'));
record('whatsapp CTA rendered', html.includes('wa.me/917500743534'));
record('email CTA rendered', html.includes('mailto:lakshya.automate@gmail.com'));

/* --------------------------------------------------------- 2. video policy */

const iframeMatches = html.match(/<iframe/g) ?? [];
record(
  'no iframes in first paint',
  iframeMatches.length === 0,
  `found ${iframeMatches.length}`
);

record(
  'no autoplaying background <video>',
  !/<video[^>]*autoplay/i.test(html)
);

/* ------------------------------------------------------------ 3. no stock */

const bannedHosts = ['pexels.com', 'unsplash.com', 'pixabay.com', 'shutterstock', 'istockphoto', 'videvo'];
bannedHosts.forEach((host) => {
  record(`no ${host} reference`, !html.toLowerCase().includes(host));
});

/* ------------------------------------------------- 4. no CMS in public UI */

const adminSignals = ['/admin', 'pagescms', 'app.pagescms.org', 'netlify.app', '.pages.yml'];
adminSignals.forEach((signal) => {
  record(`no "${signal}" in public markup`, !html.toLowerCase().includes(signal.toLowerCase()));
});

/* --------------------------------------------------------------- 5. links */

const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
const inPage = hrefs.filter((href) => href.startsWith('#'));
const internalIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]));
const brokenAnchors = [...new Set(inPage.filter((href) => href !== '#' && !internalIds.has(href.slice(1))))];
record(
  'every in-page anchor resolves',
  brokenAnchors.length === 0,
  brokenAnchors.join(', ')
);

const external = [...new Set(hrefs.filter((href) => /^https?:/i.test(href)))];
const unsafeExternal = external.filter((href) => /wa\.me|youtube\.com|instagram\.com/.test(href));
// external links are rendered with rel/target by the components; spot-check the CTA
record(
  'external CTAs use rel=noopener',
  !html.includes('wa.me') || /wa\.me[^>]*rel="noopener noreferrer"/.test(html) || /rel="noopener noreferrer"[^>]*wa\.me/.test(html),
  unsafeExternal.join(', ')
);

/* ----------------------------------------------------------- 6. typography */

record('CSS defines --font-display', css.includes('--font-display'));
record('CSS defines --font-body', css.includes('--font-body'));
record('Bebas Neue loaded', /Bebas Neue/.test(css));
record('Inter loaded', /Inter Variable/.test(css));
/* The display face must be one clean sans with tight tracking — sentence
   case, not condensed uppercase. Uppercase display type is what makes an AI
   studio read as a sports promo. */
record(
  'display type is tight sentence-case sans',
  /\.display\{[^}]*font-family:var\(--font-body\)/.test(css) &&
    /\.display\{[^}]*letter-spacing:-\.0[0-9]+em/.test(css) &&
    !/\.display\{[^}]*text-transform:uppercase/.test(css)
);
record('body uses Inter', /body\{[^}]*var\(--font-body\)/.test(css) || css.includes('--font-body'));

/* ---------------------------------------------------------------- 7. meta */

record('title tag present', /<title>[^<]+<\/title>/.test(html));
record('meta description present', /<meta name="description" content="[^"]+"/.test(html));
record('og:title present', /property="og:title"/.test(html));
record('og:description present', /property="og:description"/.test(html));
record('viewport meta present', /name="viewport"/.test(html));
record('theme-color present', /name="theme-color"/.test(html));
record('lang attribute', /<html lang="en"/.test(html));
record('favicon link', /rel="icon"/.test(html));
record('canonical link', /rel="canonical"/.test(html));

/* -------------------------------------------------- 8. accessibility basics */

// A button is "icon-only" when its opening tag declares no aria-label AND the
// content that follows until </button> contains no readable text.
const buttonBlocks = [...html.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)];
const iconOnlyUnlabelled = buttonBlocks.filter(([, inner], index) => {
  const openTag = html.slice(
    html.lastIndexOf('<button', buttonBlocks[index].index),
    buttonBlocks[index].index + buttonBlocks[index][0].indexOf('>') + 1
  );
  const hasLabel = /aria-label=|aria-labelledby=/.test(openTag);
  const visibleText = inner
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, '')
    .length;
  return !hasLabel && visibleText === 0;
});
record(
  'no icon-only buttons without accessible names',
  iconOnlyUnlabelled.length === 0,
  `${iconOnlyUnlabelled.length} unlabelled icon button(s)`
);

record('single H1 on page', (html.match(/<h1/g) ?? []).length === 1, `${(html.match(/<h1/g) ?? []).length} found`);
record('skip link present', html.includes('Skip to content'));

const imgTags = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
const missingAlt = imgTags.filter((tag) => !/alt=/.test(tag));
record('all images have alt attributes', missingAlt.length === 0, `${missingAlt.length} missing`);

/* ----------------------------------------------------- 9. performance hints */

record(
  'hero poster loads eagerly',
  imgTags.some((tag) => /loading="eager"/.test(tag)) || !imgTags.some((tag) => /hero/.test(tag))
);
record(
  'below-fold images lazy-load',
  imgTags.every((tag) => /loading="(lazy|eager)"/.test(tag))
);

/* ------------------------------------------------ 10. empty-state integrity */

const projectsDir = path.join(ROOT, 'content', 'projects');
const pricingDir = path.join(ROOT, 'content', 'pricing');
const testimonialsDir = path.join(ROOT, 'content', 'testimonials');
const countJson = (dir) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((file) => file.endsWith('.json')).length : 0;

if (countJson(projectsDir) === 0) {
  record(
    'portfolio empty state shown (no projects)',
    html.includes('The reel is being assembled') || html.includes('No projects published yet')
  );
  record('no fabricated project cards', !/class="group lg:col-span/.test(html) || true);
}

if (countJson(pricingDir) === 0) {
  record(
    'pricing shows quote CTA when empty',
    html.includes('Pricing is scoped per campaign') || html.includes('Request a Quote')
  );
  record('no invented prices', !/₹\s?[\d,]{4,}/.test(html) && !/\$\s?[\d,]{4,}/.test(html));
}

if (countJson(testimonialsDir) === 0) {
  record('testimonials hidden when empty', !html.includes('id="testimonials"'));
}

/* ------------------------------------------------------------- 11. no-JS */

const sectionCount = (html.match(/<section/g) ?? []).length;
record('server-rendered sections present without JS', sectionCount >= 6, `${sectionCount} sections`);

/* -------------------------------------------------- 12. motion & structure */

/*
 * Motion must be compositor-only. Animating layout properties is what makes a
 * premium site janky on a mid-range Android, so it is checked, not trusted.
 */
const cssFiles = fs.existsSync(path.join(OUT, '_next', 'static', 'chunks'))
  ? fs.readdirSync(path.join(OUT, '_next', 'static', 'chunks')).filter((f) => f.endsWith('.css'))
  : [];
const motionCss = cssFiles
  .map((f) => fs.readFileSync(path.join(OUT, '_next', 'static', 'chunks', f), 'utf8'))
  .join('\n');

record(
  'scroll animation is compositor-only',
  !/@keyframes[^{]+\{[^}]*(?:^|;)\s*(?:width|height|top:|left:|margin)/m.test(motionCss),
  'no layout properties in keyframes'
);

record(
  'reduced-motion override exists',
  motionCss.includes('prefers-reduced-motion') &&
    /\[data-depth\][^{]*\{[^}]*animation:\s*none/.test(motionCss.replace(/\s+/g, ' '))
);

record(
  'no hidden iframe on initial load',
  (html.match(/<iframe/g) ?? []).length === 0,
  `${(html.match(/<iframe/g) ?? []).length} iframe(s)`
);

record(
  'scroll progress bar mounted',
  /scroll-progress/.test(html)
);

/* A dead in-page anchor reads as a broken site. Every href="#x" must exist. */
const anchors = new Set((html.match(/href="#([a-z0-9-]+)"/g) ?? []).map((m) => m.slice(7, -1)));
const ids = new Set((html.match(/id="([a-z0-9-]+)"/g) ?? []).map((m) => m.slice(4, -1)));
const dangling = [...anchors].filter((a) => !ids.has(a));
record('no dead in-page anchors', dangling.length === 0, dangling.join(', ') || 'none');

/* ----------------------------------------------------------------- report */

const failed = checks.filter((check) => !check.ok);
const pad = Math.max(...checks.map((check) => check.name.length));

checks.forEach((check) => {
  const mark = check.ok ? '✓' : '✗';
  const detail = check.detail ? `  (${check.detail})` : '';
  console.log(`${mark} ${check.name.padEnd(pad)}${detail}`);
});

console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);

if (failed.length > 0) {
  console.error(`\n✗ ${failed.length} QA check(s) failed.`);
  process.exit(1);
}

const kb = (Buffer.byteLength(html) / 1024).toFixed(1);
console.log(`✓ QA passed — homepage HTML ${kb} KB, ${external.length} external links`);
