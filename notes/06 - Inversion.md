---
title: 06 — Inversion
type: thinking
mode: inversion
tags: [techiral, thinking]
updated: 2026-11-29
---

# 06 — Inversion

Back: [[05 - Probability Thinking]]. Next: [[07 - Bayesian Update]].

For every part: **how does this fail at its job?** The failure list is the
spec. This note is the checklist the build is verified against.

## Hero

| Failure | Cause | Guard |
|---|---|---|
| Hook is clever but does not say what is sold | Brand-first headline | Headline names the outcome, sub-line names the product |
| Video makes it slow, not premium | Unoptimised autoplay | Poster first; loop only after buffer; ≤1 video |
| First screen has no proof | Only a claim | Work visible in the first screen (work strip) |
| CTA is invisible on a bright frame | Contrast roulette | Fixed scrim + solid button, tested against the poster |
| Looks great, converts nobody | No risk reversal | Trust line + assurances, always present |

## Work gallery

| Failure | Cause | Guard |
|---|---|---|
| Premium site, weak first card | Ordering by date | Manual display order; strongest first |
| Rail is undiscoverable on desktop | No affordance | Arrows + progress rail + peek of next card |
| Filter hides everything | No empty state for a category | "Nothing in this category yet" + reset |
| Vertical work looks cropped | Wrong ratio frame | Ratio from the project, never a fixed frame |
| Video loads the whole page | iframes on load | Thumbnail-first, one iframe on click |

## Result metrics (the ROAS block)

| Failure | Cause | Guard |
|---|---|---|
| Reads as invented numbers | Round, unsourced figures | Per-project, sourced, "client-reported" label |
| Vanity metrics ("3M views") | Easy to choose | Default to business metrics (ROAS, CPA, CTR, CVR) |
| Empty and looks broken | No designed empty state | Whole block hides when no project has results |

## Problem / "otherwise what"

| Failure | Cause | Guard |
|---|---|---|
| Reads as pressure-selling | Countdowns, urgency | Statement of fact, no timer, no exclamation |
| Insults the buyer | "Your ads are bad" | Blame the constraint, not the person |
| Vague | "You are losing money" | Name the specific leak (production cost, timeline, volume) |

## Perceived value

| Failure | Cause | Guard |
|---|---|---|
| Generic superlatives | "Premium quality" | Only checkable rows |
| Unprovable | No evidence behind the row | Delete if it cannot be pointed at |

## Testimonials

| Failure | Cause | Guard |
|---|---|---|
| Looked fake | Stock avatars, perfect prose | Real names, real screenshots, allow imperfection |
| Unreadable screenshot | Phone crop, dark mode | Framed, fixed aspect, CMS warning |
| Break coherence | Raw screenshots at random sizes | Device frame, one treatment for all |

## Pricing

| Failure | Cause | Guard |
|---|---|---|
| Compared, not justified | Price before value | Value section always above pricing |
| Empty looks broken | No quote state | "Request a quote" fallback, always |
| Anchor too low | Cheapest package highlighted | Highlight the one to sell |

## Motion (the whole site)

| Failure | Cause | Guard |
|---|---|---|
| Jank | Animating layout properties | Only transform/opacity, compositor-only |
| Motion sickness | No reduced-motion path | Full `prefers-reduced-motion` override |
| Fatigue | Everything moves | Three tiers, one accent effect |
| Battery drain | Infinite loops everywhere | Loops pause off-screen |
| SEO regression | Content only after JS | All copy server-rendered; motion is additive |

## Inquiry

| Failure | Cause | Guard |
|---|---|---|
| Too long, abandoned | 7 fields feel like a form | Progressive: required minimal, budget optional |
| Wrong destination | Broken WhatsApp link | Pre-filled, tested with the real number |
| No confirmation | Click, nothing visible | Visible "opening WhatsApp" state |
| No fallback | WhatsApp not installed | Email link beside it |

## Site-wide

| Failure | Cause | Guard |
|---|---|---|
| AI-shop feeling | Gradient cards, stock photos | Banned list, enforced in review |
| Content rot | Fields the owner never fills | Designed empty states everywhere |
| Data loss | CMS deletes empty fields | `settings.content.merge: true` + validator |
| Slow build | Heavy dependencies | No motion library; CSS scroll timelines |

## The meta-inversion

**How does this whole effort fail?**

The likeliest failure is not a bug. It is: *a beautiful site with no work in
it.* Every mechanism above assumes proof exists. If the gallery stays empty,
the site is an elegant brochure for a studio that has not shipped.

That is why the first line of the deliverable is not a feature — it is
"publish three real projects."
