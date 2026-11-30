---
title: 08 — Critical Thinking
type: thinking
mode: critical
tags: [techiral, thinking]
updated: 2026-11-29
---

# 08 — Critical Thinking

Back: [[07 - Bayesian Update]]. Next: [[09 - Long Term]].

Where is the evidence, how strong is it, and what am I taking on faith?

## Evidence audit

| Claim used | Source strength | Verdict |
|---|---|---|
| ~7% conversion loss per second of load | Repeated industry measurement (Akamai/Google lineage) | **Strong.** Directionally safe; exact figure is context-dependent |
| Scroll timelines baseline in Chrome 115+/Safari 18+/FF 130+ | Browser compatibility data | **Strong.** Verified against current docs |
| `background-attachment: fixed` broken on iOS Safari | Long-standing, well documented | **Strong.** Never use for parallax |
| Video lifts conversion 9–18% *when it demonstrates product* | Aggregated marketing studies | **Medium.** Wide range, high variance, condition attached |
| Autoplay + slow load *hurts* conversion | Same studies, consistent condition | **Medium-strong.** The condition is what matters |
| PAS framework | Practice convention, not a controlled study | **Medium.** Describes a real mechanism (loss aversion) even if the acronym is branding |
| Specific testimonials beat vague by ~3x | One aggregated claim | **Weak.** Directionally believable, the multiplier is not trustworthy |
| Minimalism beats maximalism for premium buyers | Inference from premium references | **Weak-medium.** It is my synthesis, not a study |

## Where I am taking things on faith

**1. That the buyer is a brand decision-maker who cares about ROAS.**
The client said so. If the true buyer is an *agency* or a *reseller*, the
result-metrics block matters less and volume pricing matters more. Flagged in
[[16 - Open Questions]].

**2. That Instagram is the main traffic source.**
This is an assumption. If traffic is cold from search, the hero must explain
what the studio is far more plainly.

**3. That the work will be strong.**
The whole design assumes publishable work exists. It does not yet. This is the
largest single risk on the project and is not a design problem.

## Sources I would not use

- "Agencies report 300% ROAS" style blog posts — unverifiable, often
  marketing for the agency.
- Conversion-rate case studies without traffic numbers — survivorship bias.
- Any claim that a specific font or colour "increases trust by X%" — the
  studies behind those are notoriously thin.

## Internal consistency check

Do my own principles survive each other?

| Principle | Tension | Resolution |
|---|---|---|
| "Motion everywhere" (client) | "Restraint converts" (evidence) | Motion in **hierarchy**, not texture. Three tiers |
| "Show work immediately" (client) | "Load fast" (evidence) | Poster + work strip in the first screen; loop later |
| "More sensational" (client) | "No pressure-selling" (premium) | One emotional peak, placed at the loss moment |
| "More customizable fields" (client) | "Every field is a hole" (systems) | Only fields with designed empty states |
| "Premium like Apple" (client) | "Mobile mid-range Android" (reality) | Compositor-only, CSS-only, no payload |

## The uncomfortable finding

The client asked for more sensation, more motion, more fields, and more
sections. **Most of those requests, implemented literally, would lower
conversion.**

The honest response is not to refuse them but to give the *feeling* they asked
for through the cheapest mechanism that produces it:

- "Video playing in the background" → a still that becomes a muted loop after
  buffer. Looks like autoplay, costs like an image.
- "Parallax everywhere" → scroll-linked depth on four elements, pure CSS.
- "More fields" → more fields, each with a defined empty state.
- "More sensational" → one peak, placed where it converts.

The disagreement is not about taste. It is about **where the cost lands.**
