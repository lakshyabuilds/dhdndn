# Techiral

An AI commercial production studio site. Static Next.js export, editable through
Pages CMS, no database and no runtime backend.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, `output: 'export'`) |
| UI | React 19, Tailwind 3.4 |
| Type | Inter Variable, self-hosted |
| Content | JSON in `content/`, edited via Pages CMS |
| Hosting | Any static host — Netlify, Vercel, GitHub Pages |

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export to out/
npm run verify       # typecheck + build + CMS schema + QA
```

## Editing content

Content is plain JSON in `content/`, edited at
[app.pagescms.org](https://app.pagescms.org). Saving commits to GitHub, which
triggers a deploy. `.pages.yml` defines every editable field.

The schema validator (`npm run check:cms`) fails the build when a field exists in
the JSON but not in the schema, because Pages CMS silently deletes those on save.

## Structure

```
app/            routes, layout, global CSS
components/
  sections/     one file per section, each self-removing when empty
  layout/       header, footer, mobile action bar
  ui/           image, icons, reveal observer
  video/        the single video player
lib/            types, content loader, YouTube helpers
content/        JSON — settings, homepage, and content collections
scripts/        CMS validator, static QA
```

## The honesty rule

The results, testimonials and before/after sections **do not render** unless they
have real content. They are fully built and appear the moment numbers or quotes
are entered.

Nothing in this repository invents a client, a metric or a testimonial. See
`PLACEHOLDERS.md` for the generated imagery that must be replaced before launch.

## Design notes

- One font, one accent colour. The accent marks state and one CTA, never body copy.
- Sections are centred and stacked. No index numbers, no hairline rules, no
  condensed uppercase display — those read as a template.
- Motion is compositor-only: CSS transforms and one IntersectionObserver. Every
  animation is disabled under `prefers-reduced-motion`.
- The hero is a nine-tile wall of work. Emptiness is the failure mode this design
  exists to avoid.
