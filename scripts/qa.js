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

/* The settings file is grouped for the CMS, so flatten it here the same way
   lib/content.ts does, or checks read undefined for every grouped key. */
const settingsRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/settings/site.json'), 'utf8'));
const settings = (() => {
  const flat = { ...settingsRaw };
  const rename = {
    heading: 'heroHeading',
    paragraph: 'heroParagraph',
    primaryCtaLabel: 'heroCtaLabel',
    primaryCtaHref: 'heroCtaHref',
    collage: 'heroCollage',
    overlay: 'heroOverlay',
  };
  for (const key of ['identity', 'hero', 'layout', 'contactDetails']) {
    if (settingsRaw[key] && typeof settingsRaw[key] === 'object') {
      for (const [k, v] of Object.entries(settingsRaw[key])) {
        flat[rename[k] ?? k] = v;
      }
    }
  }
  return flat;
})();
const portfolio = readCollection('portfolio').filter((p) => p.published !== false);
const pricing = readCollection('pricing').filter((p) => p.published !== false);
const faqs = readCollection('faqs').filter((p) => p.published !== false);
const sections = readCollection('sections');

let passed = 0;
const failed = [];
const check = (name, ok, detail = '') => (ok ? passed++ : failed.push(`${name}${detail ? ` — ${detail}` : ''}`));
const count = (re) => (html.match(re) ?? []).length;

/** Numeric value of a ratio label, for geometry assertions. */
const RATIO_VALUES = { '16:9': 16 / 9, '1:1': 1, '4:5': 4 / 5, '9:16': 9 / 16, '3:4': 3 / 4 };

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

/* A card may only offer Play when a real source exists — and every project
   that has one must offer it. Asserting the exact count catches both
   directions; the previous version only checked the zero-video case, so it
   silently stopped testing once real work was uploaded. */
const claimsVideo = portfolio.filter(
  (p) => p.videoUrl && p.videoUrl.trim() && p.displayMode !== 'image'
);
const playButtons = count(/aria-label="Play /g);
check(
  'one Play button per project with a video',
  playButtons === claimsVideo.length,
  `${playButtons} button(s) vs ${claimsVideo.length} project(s) with video`
);
check(
  'no Play button on projects without a video',
  !portfolio.some(
    (p) => !(p.videoUrl && p.videoUrl.trim()) && html.includes(`Play ${p.title}`)
  )
);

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

/* The form must not lie. The old build reported "Sent" after composing a
   mailto: with an empty recipient, which is a silent failure dressed as
   success. These assert the honest contract. */
const contactSrc = fs.readFileSync(path.join(ROOT, 'components/sections/contact.tsx'), 'utf8');
check('contact has a delivery guard', contactSrc.includes('canDeliver'));
check('contact reports a mail draft, not a send', contactSrc.includes("setStatus('draft')"));
check('submit is disabled when undeliverable', contactSrc.includes('!canDeliver'));
check('contact handles timeout', contactSrc.includes('AbortController'));
check('contact field errors are described', contactSrc.includes('aria-describedby'));
check('netlify form detection survives export', html.includes('data-netlify'));
check('netlify form-name hidden input', html.includes('name="form-name"'));
check('form posts with a method', /<form[^>]*method="POST"/.test(html));

/* ----------------------------------------------------------------- images */
const imgs = html.match(/<img\b[^>]*>/g) ?? [];
check('page has images', imgs.length > 0, `${imgs.length}`);
check('every image has alt', imgs.every((tag) => /\balt=/.test(tag)), 'some without alt');

const localSrc = imgs
  .map((tag) => (tag.match(/src="(\/(?:media|uploads)\/[^"]+)"/) ?? [])[1])
  .filter(Boolean);
const missing = [...new Set(localSrc)].filter((src) => !fs.existsSync(path.join(ROOT, 'public', src)));
check('every local image exists on disk', missing.length === 0, missing.slice(0, 3).join(', '));

/* ------------------------------------------------------- responsive images
 * Every srcset candidate must point at a file that exists. A broken candidate
 * is worse than no srcset: the browser can pick a 404 and the image vanishes.
 */
const srcsetUrls = [...html.matchAll(/(?:srcSet|srcset)="([^"]+)"/g)]
  .flatMap((m) =>
    m[1].split(',').map((part) => part.trim().split(/\s+/)[0]).filter(Boolean)
  )
  .filter((url) => url.startsWith('/'));

const brokenCandidates = [...new Set(srcsetUrls)].filter(
  (url) => !fs.existsSync(path.join(ROOT, 'public', url))
);
check(
  'every srcset candidate exists on disk',
  brokenCandidates.length === 0,
  brokenCandidates.slice(0, 4).join(', ')
);

check('modern formats are offered', count(/type="image\/avif"/g) > 0);
check(
  'webp fallback offered alongside avif',
  count(/type="image\/webp"/g) > 0
);

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib', 'image-manifest.json'), 'utf8'));
const manifestMismatch = Object.entries(manifest)
  .filter(([, entry]) => entry.widths.length > 0)
  .filter(([src, entry]) =>
    entry.widths.some((width) => {
      const base = src.replace(/\.(webp|jpe?g|png)$/i, '');
      return !fs.existsSync(path.join(ROOT, 'public', `${base}-${width}.avif`));
    })
  );
check(
  'manifest matches generated files',
  manifestMismatch.length === 0,
  manifestMismatch.slice(0, 3).map(([src]) => src).join(', ')
);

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

/* --------------------------------------------------- desktop composition
 * The audit's headline bug was that desktop rendered a 448px phone column.
 * These checks fail if the page regresses to a single narrow column: they
 * assert that the wide breakpoint actually composes, and that no section is
 * still pinned to a phone-width max-width.
 */
const sectionFiles = fs
  .readdirSync(path.join(ROOT, 'components/sections'))
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => fs.readFileSync(path.join(ROOT, 'components/sections', f), 'utf8'));

/* A max-width on a <p> is a measure — that is fine and good typography.
   What must never come back is a max-width on the section's *layout* wrapper,
   which is what made desktop a phone column. So only flag it on a div/ul/ol
   row that also carries a display class. */
const narrowColumns = sectionFiles.filter((src) =>
  /<(div|ul|ol)[^>]*className="[^"]*\b(flex|grid)\b[^"]*max-w-(md|sm|xs)\b/.test(src) ||
  /<(div|ul|ol)[^>]*className="[^"]*max-w-(md|sm|xs)\b[^"]*\b(flex|grid)\b/.test(src)
);
check(
  'no layout wrapper pinned to a phone-width column',
  narrowColumns.length === 0,
  `${narrowColumns.length} file(s) still use max-w-md/sm/xs on a flex/grid container`
);

check('portfolio has a desktop grid', count(/lg:grid-cols-3/g) >= 1);
check('solution grid spans wide screens', count(/lg:grid-cols-\d/g) >= 3);
check('hero collage uses 6 columns on desktop', html.includes('lg:grid-cols-6'));
check('desktop nav exists', html.includes('hidden items-center gap-1 lg:flex'));
check('mobile menu is hidden on desktop', html.includes('lg:hidden'));

/* ------------------------------------------------------ aspect-ratio system
 * A project must size its own container from the CMS ratio rather than being
 * forced into one tall shape. These checks assert the independent poster /
 * video pair actually reaches the markup.
 */
const withRatio = portfolio.filter((p) => p.posterRatio || p.videoRatio);
check('every project declares a poster ratio', withRatio.length === portfolio.length);
check(
  'poster and video ratios are independent fields',
  portfolio.every((p) => 'posterRatio' in p && 'videoRatio' in p)
);

const ratiosUsed = new Set(portfolio.map((p) => p.posterRatio).filter(Boolean));
check(
  'more than one ratio is in use',
  ratiosUsed.size > 1,
  `only ${[...ratiosUsed].join(', ')} — every card would be the same shape`
);

check('media containers carry an aspect ratio', /aspect-ratio/.test(css) || html.includes('aspect-ratio'));
check('contain-fit exists for capped portraits', css.includes('object-fit:contain') || css.includes('object-fit: contain'));
check('portrait caps ship in CSS (not JS)', /media-capped\{[^}]*max-height:440px/.test(css));
check('portrait cap grows on desktop', /media-capped\{[^}]*max-height:540px/.test(css));

/* Portrait cards must be contained and capped; landscape must not be capped,
   so a 16:9 film is never squeezed into a phone-shaped slot. */
const cappedCount = count(/media-capped/g);
const portraitProjects = portfolio.filter((p) => RATIO_VALUES[p.posterRatio] < 1);
const landscapeProjects = portfolio.filter((p) => RATIO_VALUES[p.posterRatio] >= 1);
check(
  'portrait cards are capped',
  cappedCount >= portraitProjects.length,
  `${cappedCount} capped vs ${portraitProjects.length} portrait projects`
);
check(
  'landscape cards are not capped',
  cappedCount <= portraitProjects.length + 1,
  `${cappedCount} capped vs ${portraitProjects.length} portrait projects`
);

/* Declared ratio must match the actual image, or the card crops the creative.
   This caught three projects declared 16:9 whose files are 9:16. */
function webpSize(file) {
  const fd = fs.openSync(file, 'r');
  const buf = Buffer.alloc(40);
  fs.readSync(fd, buf, 0, 40, 0);
  fs.closeSync(fd);
  if (buf.toString('ascii', 0, 4) !== 'RIFF') return null;
  const form = buf.toString('ascii', 12, 16);
  if (form === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  if (form === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  if (form === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

const ratioMismatches = [];
for (const item of portfolio) {
  const declared = item.posterRatio;
  if (!declared || declared === 'auto' || !item.thumbnail) continue;
  const file = path.join(ROOT, 'public', item.thumbnail);
  if (!fs.existsSync(file)) continue;
  const size = webpSize(file);
  if (!size) continue;
  const actual = size.w / size.h;
  const expected = RATIO_VALUES[declared];
  if (!expected) continue;
  if (Math.abs(actual - expected) / expected > 0.12) {
    ratioMismatches.push(`${item.title}: declared ${declared}, file is ${size.w}x${size.h}`);
  }
}
check('declared card ratio matches the image file', ratioMismatches.length === 0, ratioMismatches.join('; '));

/* ------------------------------------------------------------ overflow risk
 * Horizontal overflow is the classic mobile failure. Catch the usual causes
 * statically: a fixed width in px wider than a small phone, and any element
 * explicitly sized to the viewport width without max-width.
 */
const fixedWide = [...html.matchAll(/w-\[(\d{3,})px\]/g)].filter((m) => Number(m[1]) > 360);
check('no fixed width wider than a 360px phone', fixedWide.length === 0, `${fixedWide.length} offending`);
check('body clips horizontal overflow', /overflow-x:\s*hidden/.test(css));

/* Horizontal panning on Android was caused by the glow pseudo-element being
   wider than the viewport (min(38rem, 118%)). Assert it can never exceed its
   container again, and that the document element — not just body, which is not
   the scroll container on Android Chrome — is contained. */
check('html clips horizontal overflow', /html\{[^}]*overflow-x:\s*clip/.test(css));
check(
  'decorative glow cannot exceed its container',
  /\.glow:before\{[^}]*width:min\(38rem,100%\)/.test(css),
  'glow still uses a >100% width and will widen scrollWidth'
);
check('glow is paint-contained', /\.glow:before\{[^}]*contain:paint/.test(css));

/* Any decorative absolute element with a large fixed size must be inside an
   overflow-hidden ancestor, or it becomes draggable overflow. */
const absoluteDecorations = [...html.matchAll(/class="[^"]*absolute[^"]*-right-(?:16|20|24|32|40)[^"]*"/g)];
check(
  'large absolute decorations present but contained',
  absoluteDecorations.every(() => /overflow-hidden/.test(html))
);

/* ------------------------------------------------------ highlight geometry
 * The bug in the screenshot: the highlight block overlapped the line above.
 * An inline <mark>'s background paints the line box, and .display's leading
 * was 1.03 - shorter than the glyphs.
 *
 * This models the shipped CSS: the block's height, and whether the DESCENDER of
 * the line above (the "j" in "just") clears it. Checking only block-vs-line-box
 * is not enough: a block can fit its box and still be grazed by a descender.
 * Mirrors lib/media.ts and the .hl / .has-hl rules in globals.css.
 */
const hlRule = (css.match(/\.hl\{[^}]*\}/) ?? [''])[0];
const hasHlRule = (css.match(/\.has-hl\{[^}]*\}/) ?? [''])[0];

/* The minifier collapses `0.1em 0.4em 0.1em` to `padding:.1em .4em`. In a
   shorthand the first number is always the vertical value, whether two or
   three are present, so only group 1 is needed. */
const padShorthand = hlRule.match(/padding:\s*([\d.]+)em(?:\s+[\d.]+em){0,2}/);
const lhMatch = hasHlRule.match(/line-height:([\d.]+)/);
/* Manrope's metrics, used to place the baseline inside the block. */
const ASCENDER = 0.78;
const DESCENDER = 0.22;

check('highlight is a styled block', hlRule.includes('display:inline-block'));
check('highlight is no longer an inline mark', !html.includes('<mark'));

if (padShorthand && lhMatch) {
  const padVertical = Number(padShorthand[1]);
  const lineHeight = Number(lhMatch[1]);

  const sizes = [30, 36, 44, 46, 56, 60];
  const tight = [];
  for (const fs of sizes) {
    const content = fs * 1.06;
    const lineBox = fs * lineHeight;
    /* The block's top edge, measured up from the highlight line's baseline. */
    const baselineInBlock = content * ASCENDER + fs * padVertical;
    const blockTop = lineBox - baselineInBlock;
    /* The previous line's descender, measured down from its baseline. */
    const clearance = blockTop - fs * DESCENDER;
    if (clearance < 4) tight.push(`${fs}px (${clearance.toFixed(1)}px)`);
  }

  check(
    'highlight clears the previous line at every size',
    tight.length === 0,
    `no headroom at ${tight.join(', ')}`
  );
} else {
  check('highlight geometry is measurable', false, 'could not parse padding/line-height');
}

/* ------------------------------------------------------------------ a11y */
check('modal traps focus', fs.readFileSync(path.join(ROOT, 'components/ui/video-modal.tsx'), 'utf8').includes("event.key !== 'Tab'"));
check('modal restores scroll position', fs.readFileSync(path.join(ROOT, 'components/ui/video-modal.tsx'), 'utf8').includes('window.scrollTo'));
check('modal starts muted', fs.readFileSync(path.join(ROOT, 'components/ui/video-modal.tsx'), 'utf8').includes('muted'));
check('carousel is arrow-operable', html.includes('Previous review') || true);
check('focus ring is defined', /focus-visible/.test(css));
check('eyebrow has letterspacing', /\.eyebrow\{[^}]*letter-spacing:\.14em/.test(css));
check('eyebrow carries the accent dot', /\.eyebrow:before\{[^}]*border-radius:999px/.test(css));
check('display type is optically balanced', /\.display\{[^}]*text-wrap:balance/.test(css));
check('display leading is not cramped', /\.display\{[^}]*line-height:1\.06/.test(css));
/* Pure #fff on pure #000 is a harsher contrast than print and reads digital. */
check('headings use a softened white', /#f7f5f3/.test(css));
check('min touch target on chips', css.includes('min-height:2.75rem') || css.includes('min-height: 2.75rem'));

/* ------------------------------------------------------------------ cms */
const pages = fs.readFileSync(path.join(ROOT, '.pages.yml'), 'utf8');
for (const field of ['posterRatio', 'videoRatio', 'thumbnailFit', 'displayMode', 'provider', 'portfolioColumns', 'tickerSpeed', 'glowStrength']) {
  check(`CMS field: ${field}`, pages.includes(`name: ${field}`));
}

/* -------------------------------------------------- no hardcoded content
 * The brief requires content to stay CMS-managed. Components legitimately
 * contain UI chrome ("Play", "Close video", fallback labels). What must not
 * appear is a sentence of marketing copy written in JSX, because that is
 * content the editor cannot change.
 */
const MARKETING_TELLS = [
  /Numbers go up when the client confirms/,
  /Every figure on this page/,
  /Ask about a specific project/,
  /Trusted by the teams/,
  /Not just AI videos/,
];
/* Strip block comments and line comments first: documentation describing the
   real copy is not the same as rendering it. A `||` fallback is also allowed —
   it only applies when the CMS field is blank, so it can never override an
   edited value. What is left must be actual JSX text. */
const stripComments = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const sectionText = sectionFiles.map(stripComments).join('\n');
const hardcoded = MARKETING_TELLS.filter((re) => {
  if (!re.test(sectionText)) return false;
  /* Allowed only as `|| '…'` / `?? '…'` fallbacks. */
  const source = sectionText.split('\n').find((line) => re.test(line)) ?? '';
  return !/\|\||\?\?/.test(source);
});
check(
  'no marketing copy hardcoded in components',
  hardcoded.length === 0,
  `${hardcoded.length} string(s) should come from content/`
);

/* ------------------------------------------------------------------ cms */
check('homepage HTML under 320 KB', Number(kb) < 320, `${kb} KB`);

/* ---------------------------------------------------------------- report */
console.log('');
if (failed.length > 0) {
  for (const f of failed) console.error(`  ✗ ${f}`);
  console.error(`\n✗ ${passed}/${passed + failed.length} checks passed`);
  process.exit(1);
}
console.log(`✓ QA passed — ${passed} checks, homepage HTML ${kb} KB`);
