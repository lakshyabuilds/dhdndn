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

Portfolio → Add entry → title, thumbnail, category, badges → save. It appears in
the rail under its category. Categories are a collection, so a new category file
becomes a new filter chip automatically.

**A card only shows Play when `videoUrl` is set.** Leave it empty and the card
renders as a still — never a button that opens an empty player.

## Contact form

Set `NEXT_PUBLIC_CONTACT_ENDPOINT` in the deploy environment to any endpoint
that accepts a JSON POST (Formspree, Basin, Getform, your own handler). Works
identically on Vercel and Netlify. With no endpoint set, the form opens a
pre-filled mail draft instead of failing silently. See `.env.example`.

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

## Generated imagery

`public/media/` holds generated commercial frames standing in for real work:
hero collage (`media/hero/`), portfolio thumbnails (`media/portfolio/`),
founder portrait (`media/founders/`), case-study poster. Every one is
replaceable from Pages CMS. The founder portrait in particular is a generated
face and should be swapped for a real photograph before launch.
