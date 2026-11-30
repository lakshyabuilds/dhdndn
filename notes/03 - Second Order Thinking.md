---
title: 03 — Second Order Thinking
type: thinking
mode: second-order
tags: [techiral, thinking]
updated: 2026-11-29
---

# 03 — Second Order Thinking

Back: [[02 - Reasoning by Analogy]]. Next: [[04 - Systems Thinking]].

First order: "add a background video to the hero, it will look premium."
Second order: and then what? Every decision on this page has a shadow.

## Decision 1 — Autoplaying hero video

**First order:** immediate motion, work visible in second one, feels alive. ✅

**Second order:**
- 3–8 MB payload → LCP goes from 0.7s to 3–6s on mobile data → **bounce rises**,
  and Google's Core Web Vitals penalise it → **SEO drops**.
- Video + scroll animation = two compositor workloads → jank exactly where the
  visitor forms their first impression.
- Three videos playing simultaneously (the client asked for "some other
  version of that playing") → three decoders on a mid-range Android → thermal
  throttle in 40 seconds → the *worst* outcome: it plays, then dies.
- Data cost. An Indian buyer on mobile data resents an unrequested 8 MB.

**Third order:** the site that was meant to prove "premium" is the one that
stutters. Premium is *effortless*. Stuttering is the opposite of premium.

**Verdict:** ship the *feeling* of autoplay without the payload — a poster
first, then a muted loop that fades in **only after** it is buffered and only
on a good connection, and never more than one. Full reasoning in
[[13 - Hero Autoplay Decision]].

## Decision 2 — Heavy parallax everywhere

**First order:** motion everywhere = sophisticated. ✅

**Second order:**
- Every scroll-linked effect competes for the compositor. Ten layers = the
  main thread looks fine but the compositor frame budget is blown.
- Motion sickness / vestibular triggers: `prefers-reduced-motion` users and a
  meaningful share of buyers feel *ill*, not impressed.
- Once everything moves, nothing reads as special — **the accent effect is
  spent**, and you cannot buy it back.

**Third order:** the page becomes fatiguing. People scroll faster to escape
it, and scroll-depth drops. The animation *reduces* how much work they see.

**Verdict:** motion is a hierarchy, not a texture. Three tiers only —
see [[12 - Motion System]].

## Decision 3 — Adding a new section for every idea

**First order:** more sections = more chances to persuade. ✅

**Second order:**
- Page length past ~8 screens causes abandonment before the ask.
- Each new section adds CMS fields → the non-technical user has more to
  maintain → **content rot** → an out-of-date site (the killer).
- Cognitive load: thirteen numbered sections already requires trust.

**Verdict:** no net new sections unless one is removed. The "otherwise what"
idea is a *subsection* of an existing beat, not a new chapter.

## Decision 4 — Asking for testimonials as screenshots

**First order:** a WhatsApp screenshot is more believable than styled quote
text. ✅ (Correct — the mechanism is strong.)

**Second order:**
- Screenshots are ugly assets: mixed fonts, blue bubbles, sideways phone
  crops → **breaks the coherence principle** from T6 in
  [[01 - First Principles]].
- Unregulated screenshots can leak phone numbers or be unreadable on mobile.

**Verdict:** yes, support them — but *framed*: a consistent device frame,
fixed aspect, object-fit cover, and a CMS warning about personal data. Three
formats, one frame. See [[14 - Testimonial Formats]].

## Decision 5 — Making the site "maximalist" as the client offered

**First order:** maximalism is on trend and shows range. ✅

**Second order:**
- Maximalism requires *perfect* craft to not read as clutter. One misaligned
  element and it reads as cheap. It has zero tolerance for the inconsistency a
  solo studio will inevitably ship.
- It fights T3 (emotion then justification): maximalist pages rarely let one
  idea land before the next arrives.

**Verdict:** choose **editorial minimalism with high-impact motion** — the A24
+ Apple combination, not maximalism. Fewer elements, each one lit properly and
moving with intent. This is also the cheapest to keep coherent as content
changes. See [[04 - Systems Thinking]].

## Decision 6 — More CMS fields

**First order:** more control is better. ✅

**Second order:** every field is a decision the owner must make later, and an
unfilled field is a hole in the design. Fields without a *default that looks
right when empty* are liabilities.

**Verdict:** add fields only where empty has a designed state. Result metrics,
testimonial formats and motion settings all get safe empty states.
