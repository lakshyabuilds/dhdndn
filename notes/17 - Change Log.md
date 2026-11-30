---
title: 17 — Change Log
type: log
tags: [techiral, log]
updated: 2026-11-29
---

# 17 — Change Log

Back: [[00 - Techiral Website MOC]].

Every change, with the reasoning note it implements. Newest first.

## 2026-11-29 — Premium rebuild pass

| Change | Why | Note |
|---|---|---|
| Thinking vault created | Client asked for first-principles → inversion before building | this folder |
| `.pages.yml` keeps `content.merge` guard | Prevented real data loss once | — |
| Work strip in hero | Proof in the first screen (T5) | [[12 - Motion System]] |
| Hero poster + optional loop | "Autoplay" without the payload | [[13 - Hero Autoplay Decision]] |
| CSS scroll timelines | Premium parallax, zero JS, no jank | [[12 - Motion System]] |
| Result metrics block | Brands buy ROAS, not video | [[15 - Result Metrics]] |
| Problem / otherwise-what beat | PAS was missing | [[10 - The Idea Engine]] |
| Testimonial formats | Screenshot + text + video, one frame | [[14 - Testimonial Formats]] |
| Motion CMS toggles | Owner can turn motion off without code | [[12 - Motion System]] |

## Earlier

- Funnel restructure (hero → work → … → footer) — see
  `CONVERSION-STRATEGY.md`
- Banana accent system — one accent, markers and state only
- `settings.content.merge: true` + validator guard, after a CMS save deleted
  twelve keys from `content/site.json`
