---
title: 15 — Result Metrics
type: build
tags: [techiral, metrics, conversion]
updated: 2026-11-29
---

# 15 — Result Metrics

Back: [[11 - The Funnel Thesis]].

The client listed what brands actually want from ads. This note turns that list
into the one block the page was missing.

## What a brand is actually buying

| What they say | What they mean | Metric |
|---|---|---|
| "We want ROAS" | Revenue per rupee spent | ROAS, MER |
| "We want reach" | More people seeing it | Impressions, CPM |
| "We want to be noticed" | Share of attention in feed | Hook rate (3s views / impressions) |
| "We want authority" | Perceived category leadership | Branded search lift |
| "We want conversions" | Purchases, not clicks | CVR, CPA |
| "We want to beat competition" | Share of voice | SoV, auction insights |
| "We want customers" | Repeat purchase | Repeat rate, LTV |
| "We want retention" | They come back | Churn, repeat orders |

## The block

For each project, the CMS allows 0–4 results:

```
value: "+38%"      metric: "hook rate"     note: "3s view-through vs. previous creative"
```

Rendered as a tight evidence strip under the featured work, and inside the
project modal. The label above the strip reads **"Client-reported"** — a small
honesty signal that costs nothing and buys a lot.

## The rules

1. **Never invent a number.** If there is no number, the block does not
   render. Even one invented figure discredits every real one.
2. **Prefer business metrics over vanity metrics.** "3M views" is cheap;
   "+38% hook rate" is a mechanism.
3. **Always include the comparison.** "+38%" against what? "vs. previous
   creative" makes it a test, not a boast.
4. **No round-number bragging.** "500+ clients" is a smell. Three real case
   results beat it.

## Why this is the highest-leverage block on the page

Everything else claims *craft*. This claims *outcome*. Craft appeals to taste;
outcome appeals to the budget holder who has to justify the spend upward.

It is also the client's own thesis — they said brands buy ROAS, reach and
retention, not videos. The page must therefore speak in those units at least
once, in a place where a number can be verified.

## Empty state

The whole block hides if no published project has results. The work gallery
still proves craft. The page is complete without it — which is the standard
this site holds itself to ([[12 - Motion System]]: motion is additive; here,
*metrics are additive*).

## What to tell the client

"Every project now has a results field. Put the real number your client gave
you — ROAS, CPA, hook rate, savings — and it appears on the card and in the
project. Leave it blank and nothing breaks. Do not guess the number: one
invented figure costs more than ten missing ones."
