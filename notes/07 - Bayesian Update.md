---
title: 07 — Bayesian Update
type: thinking
mode: bayesian
tags: [techiral, thinking]
updated: 2026-11-29
---

# 07 — Bayesian Update

Back: [[06 - Inversion]]. Next: [[08 - Critical Thinking]].

What should I believe *now* that I did not believe before this research — and
what did research actually change? Only updating where the evidence moved.

## Prior → Posterior

**On hero video.**
- Prior: autoplay hero video looks premium, so ship it.
- Evidence (2026): video can lift conversions 9–18% **when it demonstrates
  the product**, but *decreases* conversion when it autoplays with sound or
  **loads slowly**; the recommended position is supplementary proof, and a
  text value proposition must still exist above the fold.
- Posterior: the video is a **conditional** win. Ship it muted, one only,
  after buffer, with the poster and full text hook intact. That is exactly
  what [[13 - Hero Autoplay Decision]] specifies. My belief moved from "yes"
  to "yes, if it costs nothing to the first paint."

**On parallax implementation.**
- Prior: JavaScript scroll listeners, throttled with rAF.
- Evidence: `animation-timeline: scroll()` / `view()` is **baseline across
  Chromium 115+, Safari 18+, Firefox 130+**, runs on the compositor thread,
  and needs no scroll listener at all. Also confirmed: `background-attachment:
  fixed` is **disabled on iOS Safari** and must not be used.
- Posterior: build the scroll effects in **pure CSS scroll-driven animation**
  with a JS-free fallback (elements simply appear), not with a scroll handler.
  This is a genuine upgrade to both smoothness and battery. Big update.

**On maximalism.**
- Prior: maximalism is fashionable, so it might read as premium.
- Evidence: the conversion literature consistently rewards *clarity, single
  focus, fewer fields, whitespace*, and every premium reference the client
  named (Apple, luxury auto) is restrained, not maximal.
- Posterior: rejected maximalism for the main page. Kept one loud moment only.

**On form length.**
- Prior: seven fields is reasonable for a high-ticket service.
- Evidence: "every extra field reduces conversions; ask only what is needed at
  this stage."
- Posterior: keep the seven (they qualify the lead and the client specified
  them), but make the two least-essential ones optional and keep the whole
  thing one screen on mobile.

**On urgency.**
- Prior: loss framing and countdowns lift conversion.
- Evidence: they lift *low-ticket* conversion and damage premium positioning;
  the client explicitly said "leave the countdown."
- Posterior: keep the loss *framing* as a factual statement; drop all timers.

## Biases I am correcting for in myself

| Bias | Where it shows up | Correction |
|---|---|---|
| **Aesthetic bias** | I want it to look good to *me*, not convert | Every visual choice must name the truth it serves |
| **Novelty bias** | Wanting to use the newest API | Only adopted scroll timelines because they *remove* JS |
| **Complexity bias** | More sections/fields feels like more value | Fewer things, each one load-bearing |
| **Sunk cost** | The existing site is already built | Rebuilt the ordering without protecting old work |
| **Authority bias** | Trusting a framework because it is famous | Cited mechanism, not the brand name |

## What I now believe, stated plainly

1. **Speed is the highest-leverage design decision** on this site. It is the
   only choice that helps every other choice.
2. **Pure-CSS scroll timelines beat JS parallax** on every axis that matters
   here: smoothness, battery, bundle size, SEO, and failure mode.
3. **The hero should feel like a video playing**, but the *bytes* should be a
   still image. The loop is a bonus, not the mechanism.
4. **Restraint converts better than spectacle** for a studio selling taste.
5. **The empty state is a design artefact**, not an error. It must look
   deliberate in every section.

## The updating rule going forward

Believe the analytics over the design argument, and the design argument over
the trend. When new data arrives, update these notes — not just the code.
