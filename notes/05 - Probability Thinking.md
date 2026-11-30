---
title: 05 — Probability Thinking
type: thinking
mode: probability
tags: [techiral, thinking]
updated: 2026-11-29
---

# 05 — Probability Thinking

Back: [[04 - Systems Thinking]]. Next: [[06 - Inversion]].

Nothing here is certain. Writing down the confidence lets a later decision be
calibrated instead of argued.

## Claims, with confidence

| # | Claim | Confidence | Basis | What would move it |
|---|---|---|---|---|
| P1 | Slow load reduces conversion | **~95%** | Repeatedly measured; ~7% per second is the common figure | Nothing realistic |
| P2 | Proof-before-claim converts better | **~85%** | Consistent across frameworks (PAS, AIDA) and sales practice | A/B test on this site |
| P3 | Vertical-first work ordering helps a social-video buyer | **~80%** | Follows from their buying context | Evidence that buyers want landscape first |
| P4 | A hero video raises *perceived* quality | **~75%** | True when it loads fast; reverses when it does not | Measure LCP and bounce |
| P5 | A background video *lowers* conversion when >2 MB | **~70%** | Load penalty is certain; magnitude is not | Real device test |
| P6 | Scroll-linked motion raises dwell time | **~65%** | Directionally supported; effect size varies wildly | Analytics |
| P7 | Screenshot testimonials outperform styled quotes | **~70%** | Authenticity heuristic is strong | Depends on screenshot quality |
| P8 | Visible pricing raises lead *quality*, may lower *volume* | **~70%** | Standard high-ticket tradeoff | Own data |
| P9 | "Otherwise what" (loss framing) lifts conversion | **~60%** | Loss aversion is real; effect on premium brands is mixed | Test carefully |
| P10 | Editorial minimalism outperforms maximalism *for this buyer* | **~65%** | Coherence argument (T6); craft risk | Would flip if the studio's work is itself loud |

## The three I would bet the site on

P1, P2, P4-conditional. Everything else is upside, not foundation.

## The one I am least sure of, and why it stays

**P9 — loss framing.** "While you wait, your competitor is already running"
can read as pressure-selling, which is exactly what a premium studio must not
do. I am including it in a *restrained* form — statement of fact, no countdown,
no urgency timer — because the client explicitly asked for "otherwise what"
and because T4 (risk) says the fear is already present; naming it helps.

**Kill condition:** if it reads as pleading, remove it. A premium brand loses
more from looking desperate than it gains from one scare.

## What I am deliberately *not* claiming

- I have no data on **this** site. Every number above is borrowed. The honest
  position is: *these are priors, not results.*
- I cannot promise a conversion rate. Anyone who does is selling.
- No A/B testing is possible in this stack without a third-party tool, which
  the client has ruled out (free only, no paid SaaS).

## So what do we do with priors

Optimise for **not being wrong badly**, not for squeezing the last 5%:

1. Never ship something that could *hurt* (autoplay payload, jank, dark
   patterns) to chase an unproven gain.
2. Ship the things with high confidence and low downside (speed, proof order,
   clear ask, risk reversal).
3. Leave the unproven upside in a form that is **one CMS toggle away from
   off** — see [[12 - Motion System]].
