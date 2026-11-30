---
title: 12 — Motion System
type: build
tags: [techiral, motion, performance]
updated: 2026-11-29
---

# 12 — Motion System

Back: [[11 - The Funnel Thesis]] · Tradeoff: [[13 - Hero Autoplay Decision]].

Goal: a page that feels **alive and expensively slow**, at 60fps on a mid-range
Android, with no animation library and no scroll listener.

## The decision: CSS scroll timelines, not JavaScript

| | JS scroll listener (rAF) | **CSS `animation-timeline`** |
|---|---|---|
| Thread | Main thread (competes with React) | **Compositor** |
| Jank risk | Medium–high on mobile | **Near zero** |
| Bundle cost | 3–30 KB (library) or custom code | **0 KB** |
| Battery | Continuous handler | **Native** |
| Failure mode | Broken animation | **Element just sits there** |
| Support | Universal | Chromium 115+, Safari 18+, Firefox 130+ |

`animation-timeline: scroll()` and `view()` are baseline since 2024. The
fallback is *invisible*: in an unsupported browser the element renders in its
final state. That is the safest possible degradation — no polyfill, no broken
layout, no cost.

**Rule: motion is additive. If it fails, the page is still complete.**

## Three tiers (and only three)

### Tier 1 — Scroll depth (page-wide, 4 elements max)

Pure CSS, driven by `animation-timeline: view()`. Elements drift at different
rates to create depth.

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    [data-parallax] {
      animation: parallax linear both;
      animation-timeline: view();
      animation-range: entry 0% exit 100%;
    }
  }
}
```

Applied to:
- the hero backdrop (slow upward drift as you leave)
- section index numbers (counter-drift)
- before/after frames (opposing directions)
- the founder portrait

**Never** applied to: body text, buttons, form fields, the gallery rail.

### Tier 2 — Entrance (per element, one observer)

Already exists: `[data-reveal]` + one `IntersectionObserver`. Upgrade from
"fade up 22px" to a **clip reveal** for headline blocks — a mask that pulls
back, which reads as editorial rather than "template fade".

### Tier 3 — The accent gesture (once per page, total)

Exactly **one** high-impact moment: the hero's slow push-in on the backdrop,
or the final CTA's scale. One, because the accent only works if it is scarce
— the same principle as the banana accent.

## The scroll progress line

A 1px banana line at the top of the viewport, driven by
`animation-timeline: scroll(root)`. Zero JS. It gives the visitor a sense of
"how far am I" — which measurably reduces abandonment on long pages.

## Hero backdrop motion (the "video" feeling)

Three layers, no video:

1. **Poster image** — a real CMS still, `priority`, ~15 KB mobile / 61 KB
   desktop. Slow `scale(1.0 → 1.06)` over 24s, `linear alternate infinite`.
2. **Grain overlay** — a CSS-only noise via repeating gradient, 3% opacity.
   Costs nothing, kills the "flat digital" look.
3. **Optional loop** — only if the CMS provides one, only after
   `canplaythrough`, only `prefers-reduced-motion: no-preference`. See
   [[13 - Hero Autoplay Decision]].

The combination reads as "video playing" at the cost of one WebP.

## The work strip (proof in the first screen)

A single row of 4–6 small stills that **drift horizontally** as a marquee,
pausing on hover and stopping entirely when reduced motion is on. It is a
`translate3d` loop on a duplicated track: one compositor layer, no layout.

Why this is the highest-value motion on the page: it puts *proof* into the
first second without any scroll, which is T5 (proof before claim) made
physical.

## Performance budget (hard limits)

| Item | Budget | Enforced by |
|---|---|---|
| Animated elements on screen | ≤ 6 | Code review |
| Compositor-only properties | 100% | Only `transform`/`opacity` allowed |
| JS motion libraries | **0** | No dependency |
| Hero video initial payload | **0 KB** | Poster only |
| `will-change` | On ≤ 4 elements, removed after | CSS review |
| Long tasks | < 50ms | No scroll handler to create them |

## Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  [data-parallax], [data-reveal] { animation: none; opacity: 1; transform: none; }
}
```

Not a nicety: vestibular disorders are common, and the client's own buyers
include people who will feel unwell. Motion must be **opt-out by default**.

## What "premium" means here, mechanically

Cheap animation: fast, bouncy, overshoots, several things at once, on everything.
Premium motion: **slow, few, linear-ish, and only on one thing at a time.**

The single most effective premium cue is **duration**. Luxury brands use
600–1200ms eases; templates use 200ms. Slower reads as more expensive, as long
as it never delays information.
