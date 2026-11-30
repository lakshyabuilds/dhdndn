---
title: 13 — Hero Autoplay Decision
type: decision
tags: [techiral, decision, video, performance]
updated: 2026-11-29
status: decided
---

# 13 — Hero Autoplay Decision

Back: [[12 - Motion System]].

## The request

> "In the background, any of my work is auto-playing... it should just load up
> and play the GIF or MP4 in the background... some other version of that is
> playing."

## The conflict

The client wants: proof in the first second, undeniably moving.
The buyer needs: the page to open *instantly*.
Media needs: bytes.

These are not reconcilable at full quality. Something must give, and it must
not be speed — see [[01 - First Principles]] T7 and [[05 - Probability
Thinking]] P1/P5 (fast load is the highest-confidence win on the board).

## The three candidate approaches

### A. Full-bleed autoplay MP4 (literal request)
- ✅ Unmistakably alive; the "wow" is immediate
- ❌ 3–8 MB before first paint on mobile data
- ❌ 3 simultaneous loops = 3 decoders = thermal throttle in ~40s
- ❌ LCP regresses from ~0.7s to several seconds
- ❌ Data cost on a buyer who did not ask for it
- **Verdict: rejected.** It buys 2 seconds of wow with 5 seconds of wait.

### B. Animated GIF
- ✅ Universally supported
- ❌ 5–20× the size of a video for the same content
- ❌ No hardware decode, no audio, 256 colours
- **Verdict: rejected.** The single worst format for a mobile first paint.

### C. Poster-first, loop-later, one at a time ← **CHOSEN**
- Frame 1: a real CMS still (15–61 KB WebP), `priority`, no blocking
- The still **itself animates** — a 24s slow push-in (Tier 3 gesture)
- If the CMS provides a loop URL: attach a muted, `playsinline` `<video>`,
  `preload="none"`, and only fade it in on `canplaythrough` **and** if
  `navigator.connection.saveData !== true` **and** reduced-motion is off
- Only **one** video ever plays; entering the gallery pauses it
- ✅ Looks like autoplay from the first frame
- ✅ Costs image bytes until the network says it can afford more
- ✅ Degrades to a beautiful still

## Why C actually satisfies the brief

The client's real goal was not "a video file". It was:

> *"Just after opening, it should show me some of your work, so professionally,
> so presentable, that it must be something very good."*

That is achieved by **proof on screen in the first paint**, which a still
delivers *faster* than a video. The loop then rewards the visitor who stays.

Additionally: **the work strip** ([[12 - Motion System]]) puts moving proof —
several pieces of work — into the first screen, which the single hero video
could never do.

## Implementation contract

```
<video autoPlay muted loop playsInline preload="none" poster={poster}>
```

- `preload="none"` — never competes with the LCP image
- attached only after the poster has painted (requestIdleCallback)
- skipped entirely when: `saveData`, `effectiveType` is 2g/slow-2g,
  `prefers-reduced-motion: reduce`, or the CMS field is empty
- a `Reels`/`Motion` toggle in the CMS: `hero.backgroundMotion` =
  `still` | `loop` | `auto`, defaulting to `auto`

## What to tell the client

"Your work is on screen before the page finishes loading, and it starts moving
on its own. It is a still that behaves like a video, so the site opens in under
a second on mobile data instead of five. When you upload a loop, it fades in
by itself on good connections and never on a phone that asked to save data."

That is the same promise, kept to the letter, without the cost.
