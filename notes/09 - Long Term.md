---
title: 09 — Long Term
type: thinking
mode: long-term
tags: [techiral, thinking]
updated: 2026-11-29
---

# 09 — Long Term

Back: [[08 - Critical Thinking]]. Next: [[10 - The Idea Engine]].

Will this still matter in one to five years, or am I building on a down-trend?

## On an uptrend (safe to build on)

| Thing | Why it holds |
|---|---|
| **Static export + CDN** | The fastest, cheapest, most durable way to serve a site. Nothing is replacing it |
| **JSON content in Git** | Diffable, portable, no lock-in. Outlives every CMS |
| **CSS scroll-driven animation** | Native, compositor-based, now baseline. The browser vendors are investing here |
| **`prefers-reduced-motion`** | Becoming an accessibility expectation, possibly regulation |
| **Proof-first ordering** | Psychology does not deprecate |
| **Speed as a signal** | Only getting more valuable as average sites get heavier |
| **Server-rendered content** | Search engines and AI crawlers both need it. Rising importance |

## On a downtrend (avoid as foundation)

| Thing | Why it fades |
|---|---|
| Heavy JS scroll libraries (Locomotive, GSAP-scroll) | Native CSS now does it, faster |
| Full-bleed autoplay showreels | Device/battery/data pressure makes them increasingly hostile |
| Infinite-scroll galleries | Bad for SEO, bad for orientation |
| Trend typography (gradient text, sticker badges) | Dated within 18 months; instantly signals "2025 template" |
| Maximalist collage | Fashion cycle; the next cycle will make it look worse, not better |
| Third-party chat widgets | GDPR/consent risk, and they look cheap |

## What "AI commercial studio" looks like in five years

The honest read: the *generation* gets commoditised. Anyone will be able to
produce an AI clip. What does not get commoditised:

- **Taste** — knowing which of 400 options is the one.
- **Direction** — the through-line that makes 6 clips a campaign.
- **Accountability** — someone who answers when the client's CMO is unhappy.

**This is why the site sells direction, not generation.** A site that sells
"we use the latest AI model" has a half-life of months. A site that sells
"we make the thing your competitor cannot match, and we answer for it" has a
half-life of years. This choice is baked into the copy: *"A directed film, not
a generation."*

## The maintenance debt I am creating

| Debt | Cost | Mitigation |
|---|---|---|
| A custom motion system | Must be understood by whoever edits it | Motion is CSS classes; no library to upgrade |
| Many CMS fields | Content rot over months | Designed empty states; every field optional |
| Custom components | Harder to hand to another developer | Zero exotic dependencies; plain React + Tailwind |
| No analytics | Cannot improve what is not measured | Documented in [[15 - Result Metrics]] with free options |

## The five-year test for every element

> **"If the client stopped touching this for two years, would it still look
> intentional?"**

- Motion: yes, it is automatic and content-independent.
- Empty states: yes, designed.
- Accent colour: yes, one accent ages better than a palette.
- Screenshot testimonials from 2026: **no** — they will look dated. So the
  design must frame them so they read as archival evidence, not current UI.

## The long-term strategic bet

Build for the buyer who will exist in 2028: **sophisticated about AI, bored by
it, and buying taste.** That buyer is unimpressed by "AI-generated". They are
impressed by work that looks like it cost more than it did.

Everything in this build points at that buyer. That is the durable position.
