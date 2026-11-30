# Techiral — AI Commercial Production Studio

A production-ready, statically generated website for **Techiral**, an AI commercial
production studio. Built with Next.js (App Router) + TypeScript + Tailwind CSS,
managed through **Pages CMS**, hosted on **Netlify**.

There is no database, no server, and no custom admin panel. Content lives in JSON
files in this repository; Pages CMS edits those files through your GitHub account.

---

## Documents

| File | What it is |
|---|---|
| `README.md` | This file — how the site works and how to run it |
| `SETUP-ANDROID.md` | Android-first setup and publishing guide |
| `CONVERSION-STRATEGY.md` | Why the page is ordered this way, and what to do first |
| `notes/` | Obsidian vault: the full reasoning behind every decision |
| `TECHIRAL-WEBSITE.zip` | Downloadable copy of everything |

## What's inside

| Piece            | Choice                                        |
| ---------------- | --------------------------------------------- |
| Framework        | Next.js 16 (App Router), static export to `out/` |
| Language         | TypeScript                                    |
| Styling          | Tailwind CSS 3                                 |
| Icons            | lucide-react                                   |
| CMS              | Pages CMS (`app.pagescms.org`) via GitHub      |
| Content storage  | JSON in `content/`                             |
| Media storage    | `public/uploads/` (committed to the repo)       |
| Video hosting    | YouTube (unlisted is fine), privacy-enhanced embeds |
| Hosting          | Netlify (`netlify.toml` included)              |
| Fonts            | Self-hosted Bebas Neue + Inter (no Google Fonts request) |

---

## Quick start (developer)

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export -> out/
npm run qa         # 56 automated checks against out/
npm run check:cms  # validates .pages.yml against Pages CMS rules
```

`npm run build` must pass before you push — Netlify runs the same command.

---

## How content management works

```
You (phone)  →  app.pagescms.org  →  GitHub commit  →  Netlify rebuild  →  live site
```

1. Sign in to **https://app.pagescms.org** with GitHub (the account that owns this repo).
2. Install the Pages CMS GitHub App on the repository when prompted.
3. Pick the repository and branch.
4. You get a visual editor for every section below. Press **Save** and the change
   is committed to GitHub. Netlify rebuilds automatically (about a minute).
5. The new content appears on the live site — no code, no deploy commands.

The CMS is **never linked from the public website**. Visitors cannot reach it.

### CMS sections

| Section in CMS        | File(s) written                       | What you control |
| --------------------- | ------------------------------------- | ---------------- |
| **Website Settings**  | `content/site.json`                   | Brand, logo, favicon, hero copy + video + poster + button, showreel, about, founder, footer, WhatsApp, email, socials, SEO, OG image |
| **Homepage Sections** | `content/home.json`                   | Section visibility switches, section order, and the copy for every homepage block |
| **Portfolio Manager** | `content/projects/*.json`             | Projects (add/edit/delete, publish/unpublish, order, video, thumbnail, aspect ratio, results) |
| **Services Manager**  | `content/services/*.json`             | Production formats: title, description, image, example video, order, publish |
| **Pricing Manager**   | `content/pricing/*.json`              | Unlimited packages: name, price, currency, deliverables, CTA, highlight, order, publish |
| **Production Process**| `content/process/*.json`              | Steps: title, description, number, image, order, visibility |
| **Testimonials**      | `content/testimonials/*.json`         | Real client quotes only — the section hides while empty |
| **FAQ**               | `content/faq/*.json`                  | Questions and answers |

### Section visibility and order

`Homepage Sections → Section visibility` has a switch for each section:
Hero, Selected work, Showreel, Services, Before and after, Production process,
Why Techiral, What you are buying, Testimonials, Pricing, Founder, Project
inquiry, FAQ, Final CTA.

Turn one off and it disappears — the layout closes the gap, and the section
numbers (01, 02, …) stay continuous automatically.

`Section order` lets you reorder the page with the up/down arrows.

### The conversion funnel

The default order is not decorative — it is the order a stranger becomes a
client:

| # | Section | What it is doing |
|---|---|---|
| — | Hero | Hook plus micro-copy: what happens if they click, and what it costs to ask |
| 1 | Selected work — short form | Authority. Vertical/square/portrait work in a horizontal swipe rail |
| 2 | Showreel | The studio reel, click-to-load |
| 3 | Services | What can be bought, and in which production formats |
| 4 | Before and after | Proof of craft, client reference vs. finished spot |
| 5 | Production process | Removes the "will this be chaos?" objection |
| 6 | Why Techiral | Differentiation |
| 7 | What you are buying | Perceived value: concrete, checkable promises |
| 8 | Testimonials | Social proof, hidden entirely when empty |
| 9 | Pricing | Anchor pricing, or the quote CTA when empty |
| 10 | Founder | The person they will actually brief |
| 11 | Project inquiry | The ask |
| 12 | FAQ | Last objections |
| 13 | Final CTA + footer | One more door, contact, socials |

**Two work tracks, one filter.** A project's `Aspect ratio` decides where it
appears — the editor never picks a track:

- `9:16`, `1:1`, `4:5` → **short form**, a horizontal rail that snaps card by
  card (66% of the screen on phones, four across on desktop).
- `16:9` → **long form**, a vertical stack of full-width cards.

The category chips above both tracks filter them together. A project with a
ratio that is not in the list is treated as long form, so nothing can go
missing.

### Video URLs

Paste **any** of these into a video field — the ID is extracted automatically:

```
https://www.youtube.com/watch?v=VIDEOID
https://youtu.be/VIDEOID
https://www.youtube.com/shorts/VIDEOID
https://www.youtube.com/embed/VIDEOID
https://m.youtube.com/watch?app=desktop&v=VIDEOID
https://www.youtube.com/live/VIDEOID
```

If you provide a thumbnail it is used; otherwise the YouTube still is fetched.
Leave the thumbnail empty and the site falls back gracefully.

Videos **never autoplay in the background**. The poster image loads first, and
the YouTube iframe is only created after a visitor taps play. The site also
uses `youtube-nocookie.com`, so no tracking cookies are set before playback.

To use an unlisted video: upload to YouTube → set visibility to **Unlisted** →
copy the link → paste into the CMS. It will still play in the embed.

### Pricing

Prices are stored as **minor units** so there is no rounding:

| You want to show | Enter the amount |
| ---------------- | ---------------- |
| ₹25,000          | `2500000`        |
| $1,500           | `150000`         |
| ₹1,25,000        | `12500000`       |

- Currency field accepts `INR`, `USD`, `EUR`, `GBP` or any custom code
  (e.g. `AED`, `SGD`). Known codes get their symbol automatically.
- **Leave the amount empty** and the package shows **“Request a Quote.”**
- Tick **Always request a quote** to hide a price you have entered.
- Add extra currencies under **Additional currencies** (also minor units).
- The site starts with **no packages at all** — you will see a single
  “Pricing is scoped per campaign” panel with a quote button until you add one.

No price is ever generated or guessed anywhere in the code.

### Media uploads

Images uploaded in the CMS are committed to `public/uploads/` and served from
`/uploads/...`. Use **WebP or compressed JPG** so the site stays fast on mobile
data — the site serves whatever you upload as-is.

---

## Deploying to Netlify

1. Push this repository to GitHub.
2. In Netlify: **Add new site → Import an existing project → GitHub** → pick the repo.
3. Build command `npm run build`, publish directory `out` are already set in
   `netlify.toml` — just confirm and deploy.
4. Every GitHub commit (including the ones Pages CMS makes) triggers a rebuild.

Once you have a domain, set it once in
**Pages CMS → Website Settings → Website address** (e.g. `https://techiral.com`).
That value is used for canonical links, Open Graph previews and structured data.

---

## Project structure

```
.
├── .pages.yml                  # Pages CMS schema — the whole admin UI
├── netlify.toml                # build command, publish dir, headers
├── next.config.js              # output: 'export', trailingSlash, images.unoptimized
├── content/
│   ├── site.json               # Website Settings
│   ├── home.json               # homepage copy, visibility, order
│   ├── projects/               # Portfolio Manager  (empty to start)
│   ├── services/               # Services Manager
│   ├── pricing/                # Pricing Manager     (empty to start)
│   ├── process/                # Production Process
│   ├── testimonials/           # Testimonials        (empty to start)
│   └── faq/                    # FAQ
├── public/uploads/             # images uploaded through the CMS
├── app/
│   ├── layout.tsx              # fonts, metadata, header, footer, mobile CTA
│   ├── page.tsx                # assembles the homepage from content/home.json
│   ├── globals.css             # design tokens, type scale, components
│   ├── not-found.tsx
│   └── icon.svg
├── components/
│   ├── layout/                 # header, footer, scroll rail, mobile CTA bar
│   ├── sections/               # one file per homepage section
│   ├── video/video-player.tsx  # the single click-to-play video component
│   ├── ui/                     # SmartImage, aspect ratios, icons, reveals
│   └── seo/structured-data.tsx # JSON-LD from CMS facts only
├── lib/
│   ├── content.ts              # reads + normalises all JSON at build time
│   ├── types.ts                # content model
│   ├── sections.ts             # resolves which sections render (drives numbering)
│   ├── youtube.ts              # URL parsing, embeds, thumbnails
│   ├── pricing.ts              # minor-unit price formatting
│   ├── contact.ts              # WhatsApp / mailto / tel helpers
│   └── inquiry.ts              # form options from real CMS content
└── scripts/
    ├── check-cms-config.js     # validates .pages.yml
    ├── qa.js                   # 56 checks against the exported site
    └── preview-with-sample-content.mjs
```

---

## Design notes

- Palette: black `#08080A`, charcoal/graphite, off-white `#F2F0EB`.
  The single accent is **banana yellow `#F5E14A`**.
- Type: **Bebas Neue** for display (condensed, all-caps) + **Inter** for body.
  Both self-hosted via `@fontsource` — no external font request.
- Motion: CSS transitions triggered by a single `IntersectionObserver`.
  No animation library. Respects `prefers-reduced-motion`.
- Imagery: every photograph on the site is either uploaded by you or a
  brand-generated still shipped as a placeholder. **No stock footage, ever.**
- Empty states: the portfolio, pricing, before/after and testimonials sections
  each have an explicit, designed empty state — never filler content.

### The banana accent

Banana yellow is a **system accent, not a theme colour**. It marks state and
interaction; it never carries meaning on its own and never fills a large area.
If you are extending the site, keep to this rule or the cinematic restraint breaks.

| Where | Treatment |
| --- | --- |
| Section index numbers (`01`–`08`) | `text-banana` |
| Hairline beside each eyebrow | `.accent-rule` (1px, 24px wide) |
| Hero live status dot | filled dot + soft halo |
| Primary CTAs (hero, header, mobile bar, form submit, final CTA) | `bg-banana` + `text-ink` |
| Secondary play buttons (video player, gallery cards) | yellow ring + yellow glyph |
| Active filter chip | `bg-banana` + `text-ink` |
| Featured badge / highlighted pricing badge | `bg-banana` + `text-ink` |
| Highlighted pricing card | `border-banana/55` |
| Checkmarks on the highlighted package | `text-banana` |
| FAQ open toggle | rotated `+` filled banana |
| Form focus ring | `outline: 2px solid var(--accent)` + 3px soft halo |
| Text selection | banana background, ink text |
| Scroll progress rail (1px, top) | `bg-banana/80` |
| Process step numbers on hover, service card indices | `text-banana` |

Tokens live in two places:

```css
/* app/globals.css */
--accent: #f5e14a;
--accent-soft: rgba(245, 225, 74, 0.18);
--accent-rule: rgba(245, 225, 74, 0.34);
```

```js
// tailwind.config.js
banana: { DEFAULT: '#F5E14A', light: '#FBF0A0', deep: '#D9C130', ink: '#2A2405' }
```

**Do not** use banana for body copy, headings, large panels, backgrounds or
gradients. Eyebrows stay `text-bone-muted`; only the index number beside them is
yellow. On the current homepage the accent appears ~70 times, and only ~10 of
those are solid fills — all of them buttons or badges.

---

## Empty by default

To be clear about what ships in the box:

- `content/projects/` — **empty**. The portfolio shows a designed empty state.
- `content/pricing/` — **empty**. Pricing shows a quote CTA.
- `content/testimonials/` — **empty**. The section is hidden entirely.
- Services, process steps and FAQ contain **factual studio copy** written for
  Techiral — no client names, no numbers, no claims that need evidence.

Nothing pretends a project, a client or a price exists.

---

## Troubleshooting

**The CMS says it cannot find the config.**
`.pages.yml` must stay at the repository root. Commit it.

**A section disappeared.**
Check `Homepage Sections → Section visibility`, then check whether its
collection is empty (an empty Work, Services, Process, Before/After, Testimonials
or FAQ collection removes its section by design).

**A video will not play.**
Confirm it is not Private, that embedding is allowed on the video, and that the
URL contains an 11-character video ID.

**Prices show “Request a Quote” when I entered a price.**
The amount is in **minor units** — `25000` is ₹250, and `250` is not a valid
price (zero values are treated as missing). Use `2500000` for ₹25,000.

**Build fails on Netlify.**
Run `npm run build` locally; the same command runs there. `npm run qa` prints
exactly which check failed.
