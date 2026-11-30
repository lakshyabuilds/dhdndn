---
title: 16 — Open Questions
type: open
tags: [techiral, open-questions]
updated: 2026-11-29
---

# 16 — Open Questions

Back: [[00 - Techiral Website MOC]].

Unproven assumptions and the specific things that would change the build. This
is the "what I would ask before spending more" list.

## Blocking the outcome (not the build)

**Q1. Does publishable work exist?**
The single biggest determinant of conversion. The design assumes it; the
repository is empty. **If no work can be published, none of this converts** —
see [[06 - Inversion]], the meta-inversion.

**Q2. Who is the actual buyer?**
Brand marketing lead (buys outcomes), agency (buys volume/white-label), or a
reseller (buys cheap)? The client's framing is a brand lead. If it is actually
agencies, the result-metrics block matters less and volume pricing matters
more.

**Q3. Where does traffic come from?**
Instagram is assumed. If it is cold search, the hero must explain the service
far more plainly, not rely on competitive framing.

**Q4. Real turnaround?**
The trust line says "reply within one business day". Must be truthful. An
unmet promise on the first screen is worse than a slower honest one.

## Design decisions I made that the client may want to reverse

| Decision | Reversible? | Cost to reverse |
|---|---|---|
| No full-bleed autoplay MP4 | Yes — CMS toggle exists | Load time on mobile |
| Editorial minimalism over maximalism | Partly — accent density | A restyle |
| No countdown / urgency timer | Yes | Premium positioning |
| Max 4 parallax elements | Yes | Possibly jank |

## Technical unknowns

- **Scroll timeline support in the buyer's browser mix.** If a large share is
  on older Android WebViews, parallax silently does not run. Acceptable —
  it fails to "static", never to "broken".
- **Whether WebP posters are enough for the hero** or whether a real video
  is needed to satisfy the brief. Verdict: try the still first, ask for a loop
  after real engagement data.
- **Whether the client will supply result metrics.** If not, the block stays
  hidden and the page loses its strongest outcome argument.

## What I would measure first (when analytics is allowed)

Since paid tools are ruled out, this must be free:

1. Scroll depth per section (`scroll` + `IntersectionObserver`, or the
   Netlify/Tally-free option)
2. `#inquiry` click count
3. Section time-in-view

**Honest position: there is no analytics in this build.** Any claim about its
conversion would be invented. The strategy document states this plainly.

## Questions for the client, in priority order

1. Can you give me 3 projects with thumbnails this week?
2. Do you have **one** before/after pair?
3. What is your real reply time?
4. Do you have a loop (MP4/WebM, ≤2MB) for the hero, or should we stay on the
   still?
5. Do you have WhatsApp screenshots you are happy to publish?
6. What is one real number from a project?
