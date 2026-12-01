# Techiral — AI video ad agency site
 
Static Next.js export. Content lives in the repository as JSON and is edited
through **Pages CMS**; any save commits to GitHub and triggers the Vercel and
Netlify builds. No database, no auth server, no runtime secrets.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export to out/
npm run verify   # typecheck + build + CMS schema + QA
```

## Edit the site

1. Push to GitHub.
2. Open <https://app.pagescms.org> and sign in with GitHub.
3. Authorise this repository.
4. Edit anything in the 18 sections listed below. Saving commits to `main`.
5. Vercel and Netlify rebuild automatically.

`.pages.yml` is the whole configuration. `npm run check:cms` fails the build if
the schema and the JSON drift apart — Pages CMS silently deletes any key that
has no matching field, which is the one way this setup can lose content.

## Content sections

| CMS section | File |
|---|---|
| 01 Website Settings | `content/settings/site.json` |
| 02 Hero | same file (`heroHeading`, `heroCollage`, `heroOverlay`) |
| 03 Portfolio Categories | `content/categories/*.json` |
| 04 Portfolio / Our Work | `content/portfolio/*.json` |
| 05 Results statistics | `content/settings/results.json` |
| 06 Case Studies | `content/case-studies/*.json` |
| 07 Founders / Team | `content/founders/*.json` |
| 08 Services | `content/services/*.json` |
| 09 Additional Services | `content/additional-services/*.json` |
| 10 How We Work | `content/workflow/*.json` |
| 11 Pricing | `content/pricing/*.json` |
| 12 Industries | `content/industries/*.json` |
| 13 Pipeline / AI Tools | `content/pipeline/*.json` |
| 14 Client Reviews | `content/testimonials/*.json` |
| 15 FAQs | `content/faqs/*.json` |
| 16 Contact + 17 Footer | `content/settings/site.json` |
| 18 Page Sections | `content/sections/*.json` |

## How the page order works

`content/sections/*.json` holds `order`, `enabled`, `eyebrow`, `heading`,
`description` and `spacing` for every section. `app/page.tsx` maps a key to a
component and sorts by `order`. Change a number in the CMS and the section
moves; set `enabled: false` and it disappears. Component layouts stay fixed.

## Adding a portfolio item

Portfolio → Add entry → title, thumbnail, category, badges → save. Categories
are a collection, so a new category file becomes a new filter chip
automatically.

**A card only shows Play when `videoUrl` is set.** Leave it empty and the card
renders as a still with a "Film pending" tag — never a button that opens an
empty player.

### Card and video ratios are separate

Two fields, on purpose:

- **Card ratio (`posterRatio`)** shapes the card in the grid: 16:9, 1:1, 4:5,
  9:16, 3:4 or auto.
- **Video ratio (`videoRatio`)** shapes the player when the ad is opened.

They are allowed to differ. A 16:9 designed thumbnail can hold a 9:16 vertical
ad, and the card will not distort it. Set the video ratio to match the exported
file, or the player letterboxes inside the frame.

Portrait cards are height-capped (440px on a phone, 540px on desktop) and switch
to `contain` over a blurred fill, so a vertical creative is shown whole rather
than cropped or stretched into a column. Landscape is never capped.

`Thumbnail fit` overrides this per project: `cover` fills the card and may crop
edges, `contain` shows the whole frame.

**Set the card ratio to match your actual image.** The build checks this: QA
reads each thumbnail's real pixel dimensions and fails if the declared ratio is
more than ~12% off. If you upload a 563×1000 file and declare 16:9, the card
crops and the check tells you.

### Layout controls

In Website Settings:

| Field | Effect |
| --- | --- |
| Portfolio columns (desktop) | 3, or 4 for a denser wall |
| Portfolio card width (mobile) | % of screen per card; 70–88 keeps the next card peeking |
| Featured projects first | Puts featured work at the front of the grid |
| Services columns (desktop) | 3 or 2 |
| Pricing layout | Cards (three-up) or List (one column) |
| Glow strength | off / subtle / strong — the banana radial behind headings |
| Ticker speed | Seconds per loop for the tool ticker (default 42) |
| Founder portrait focal X/Y | Fixes an awkwardly cropped portrait without re-uploading |
| Process video ratio | Shape of the workflow film |

## Contact form

The form always tells the visitor what actually happened. Three paths:

1. **`NEXT_PUBLIC_CONTACT_ENDPOINT` set** → POSTs to it. JSON by default;
   urlencoded when the value is `/`, which is what Netlify's form handler
   expects. Works on both hosts from one codebase.
2. **No endpoint, but a site email set** in Website Settings → composes a
   pre-filled mail draft and says "your mail app should have opened", not
   "sent". The browser cannot know whether a mail client delivered anything.
3. **Neither configured** → submit is disabled with the reason shown. It does
   not compose a `mailto:` with no recipient and pretend to succeed.

Netlify needs no third-party account: set `NEXT_PUBLIC_CONTACT_ENDPOINT=/` and
submissions land in the Netlify dashboard, because the form already carries
`data-netlify` and a hidden `form-name`. On Vercel use Formspree or similar.
See `.env.example`.

Validation runs per field on blur and on submit, with `aria-invalid`,
`aria-describedby` and focus moved to the first bad field.

## Deploy

**Vercel** — import the repo. `vercel.json` sets build command and output dir.

**Netlify** — import the same repo. `netlify.toml` sets `npm run build`, publish
`out`, Node 22 and cache headers.

Both read the same committed content, so there is one source of truth.

## Honesty rules baked into the build

- No portfolio item ships with an invented video, client result or badge.
- The Results section publishes no figure until `mainStatValue` / stats are real.
- Testimonials render nothing until real reviews exist (verified working when added).
- No `aggregateRating` in structured data — there is no verified review count.
- Pricing tiers are real scope; prices are quoted per brief rather than invented.

## Responsive images

`npm run build` first runs `scripts/images.js`, which transcodes every source
image into AVIF and WebP at the widths the layout actually uses. `SmartImage`
emits a `<picture>` with those sources and the original as the fallback.

- Variants are gitignored and regenerated each build — they are artifacts, not
  source. Do not commit them.
- `lib/image-manifest.json` records which widths were really written. The
  component reads it instead of guessing, so it never advertises a candidate
  that was not produced.
- `sharp` is optional. If it is missing the step skips and the site still
  builds with the original files.
- QA fails if any `srcset` candidate is missing from disk.

## Generated imagery

`public/media/` holds generated commercial frames standing in for real work:
hero collage (`media/hero/`), portfolio thumbnails (`media/portfolio/`),
founder portrait (`media/founders/`), case-study poster. Every one is
replaceable from Pages CMS. The founder portrait in particular is a generated
face and should be swapped for a real photograph before launch.
