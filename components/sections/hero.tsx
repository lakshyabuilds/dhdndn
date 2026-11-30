'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Play } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { parseYouTubeId, youTubeEmbedUrl, resolveThumbnail } from '@/lib/youtube';
import type { Hero as HeroContent, SiteSettings } from '@/lib/types';

/**
 * Opening frame — a screening room, not a landing page header.
 *
 * Motion strategy (see notes/13 - Hero Autoplay Decision):
 *
 *  - The backdrop is a real still, marked `priority`, that *itself* moves
 *    (a 26s slow push-in). The page therefore feels like footage from the
 *    very first frame, at the cost of one WebP.
 *  - If the CMS supplies a loop AND the device/connection says it is free,
 *    a muted video fades in over the still. It never blocks first paint,
 *    never plays with sound, and never runs on save-data or reduced motion.
 *  - The work strip is a compositor-only marquee of real stills, so proof is
 *    on screen before any scroll happens.
 */
export function Hero({
  content,
  settings,
}: {
  content: HeroContent;
  settings: SiteSettings;
}) {
  const [playing, setPlaying] = useState(false);
  const [loopReady, setLoopReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const videoId = parseYouTubeId(content.videoUrl || settings.heroVideoUrl);
  const poster =
    content.poster?.trim() ||
    settings.heroBackgroundPoster?.trim() ||
    resolveThumbnail({ videoUrl: content.videoUrl || settings.heroVideoUrl, quality: 'maxres' }) ||
    '';

  const headline = content.hook || content.headline || settings.heroHeadline;
  const supporting = content.subheadline || settings.heroSupportingText;

  const primaryLabel = content.primaryCta.label || settings.heroButtonText || 'Start a Project';
  const primaryHref = settings.heroButtonDestination || '#inquiry';

  const loop = content.backgroundLoop?.trim();
  const wantsLoop = Boolean(loop) && content.backgroundMotion !== 'still';
  const strip = content.strip;

  const isExternal = (href: string) => /^(https?:|mailto:|tel:)/i.test(href);

  /**
   * Attach the loop only when it is genuinely free to do so.
   * No loop on: reduced motion, save-data, 2g/slow-2g, or when the CMS
   * explicitly asks for a still.
   */
  useEffect(() => {
    if (!wantsLoop) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    type NetInfo = { saveData?: boolean; effectiveType?: string };
    const connection = (navigator as Navigator & { connection?: NetInfo }).connection;
    if (connection?.saveData) return;
    if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) return;

    const video = videoRef.current;
    if (!video) return;

    if (content.backgroundMotion === 'loop') {
      // Explicit opt-in from the CMS: load immediately, still muted + inline.
      video.load();
      return;
    }

    // 'auto': wait until the page is idle, so the LCP image always wins.
    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    const w = window as IdleWindow;
    if (w.requestIdleCallback) w.requestIdleCallback(() => video.load(), { timeout: 2200 });
    else window.setTimeout(() => video.load(), 1200);
  }, [wantsLoop, content.backgroundMotion, loop]);

  /** Pause the loop when the hero is off-screen: no wasted decode or battery. */
  useEffect(() => {
    if (!loopReady) return;
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.05 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [loopReady]);

  return (
    <section id="top" className="relative isolate overflow-hidden bg-ink">
      {/* ---------------------------------------------------------- backdrop */}
      <div className="absolute inset-0 -z-10" data-depth="backdrop">
        <div className="absolute inset-0 overflow-hidden">
          {poster ? (
            <SmartImage
              src={poster}
              srcMobile={settings.heroBackgroundPosterMobile || undefined}
              alt=""
              className="h-full w-full"
              imgClassName="hero-breathe object-cover object-center opacity-[0.42] sm:opacity-50"
              priority
              sizes="100vw"
            />
          ) : (
            <HeroBackdropFallback />
          )}

          {/* The loop, only once it can actually play. */}
          {wantsLoop ? (
            <video
              ref={videoRef}
              className={`absolute inset-0 h-full w-full object-cover ${
                loopReady ? 'fade-in-1200 opacity-100' : 'opacity-0'
              }`}
              src={loop}
              poster={poster || undefined}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden
              tabIndex={-1}
              onCanPlay={() => setLoopReady(true)}
            />
          ) : null}
        </div>

        {/* Cinematic grade: dark at the base, lighter at the top, vignetted. */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/90 via-ink/60 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,transparent_0%,rgba(5,5,6,0.5)_68%,#050506_100%)]" />
        <div className="grain grain-live absolute inset-0" />
      </div>

      <div className="shell relative flex min-h-[100svh] flex-col pb-0 pt-[calc(var(--header-h)+2.5rem)]">
        {/* Eyebrow + availability */}
        <div className="flex items-center gap-3" data-depth="index">
          {content.eyebrow ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--accent-rule)] bg-ink-950/40 px-3 py-1.5 text-[0.625rem] font-medium uppercase tracking-wider2 text-bone/80 backdrop-blur-sm">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-banana/70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-banana" />
              </span>
              {content.eyebrow}
            </span>
          ) : null}
        </div>

        {/* --------------------------------------------------- headline block */}
        <div
          className="mt-auto max-w-5xl pt-16"
          data-depth="foreground"
        >
          <h1 className="display-xl text-bone [text-shadow:0_2px_60px_rgba(5,5,6,0.6)]">
            {headline}
          </h1>

          {supporting ? (
            <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-bone-soft/85 sm:mt-7 sm:text-lg">
              {supporting}
            </p>
          ) : null}

          {content.supportLine ? (
            <p className="mt-3 hidden max-w-lg text-sm leading-relaxed text-bone-muted sm:block">
              {content.supportLine}
            </p>
          ) : null}
        </div>

        {/* -------------------------------------------------------- actions */}
        <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center sm:gap-4">
          {content.primaryCta.enabled && primaryLabel ? (
            <a
              href={primaryHref}
              className="btn w-full bg-banana text-ink hover:bg-banana-light sm:w-auto"
              {...(isExternal(primaryHref)
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              {primaryLabel}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          ) : null}

          {content.secondaryCta.enabled && content.secondaryCta.label ? (
            <a
              href={content.secondaryCta.href || '#work'}
              className="btn-ghost w-full sm:w-auto"
              {...(isExternal(content.secondaryCta.href)
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              {content.secondaryCta.label}
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          ) : null}

          {videoId ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group inline-flex items-center gap-3 self-start py-2 text-[0.6875rem] font-semibold uppercase tracking-wider2 text-bone-dim transition-colors hover:text-bone sm:ml-2"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--accent-rule)] text-banana transition-colors group-hover:border-banana group-hover:bg-banana group-hover:text-ink">
                <Play className="ml-0.5 h-3 w-3 fill-current" />
              </span>
              Watch the hero film
            </button>
          ) : null}
        </div>

        {/* --------------------------------------------- conversion micro-copy */}
        {content.trustLine || content.assurances.length > 0 ? (
          <div className="mt-6 flex flex-col gap-3">
            {content.trustLine ? (
              <p className="max-w-xl text-[0.8125rem] leading-relaxed text-bone-soft/70">
                {content.trustLine}
              </p>
            ) : null}
            {content.assurances.length > 0 ? (
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {content.assurances.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-[0.625rem] uppercase tracking-wider2 text-bone-muted"
                  >
                    <span className="h-1 w-1 shrink-0 bg-banana" />
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {/* ----------------------------------------------------- stats strip */}
        {content.stats.length > 0 ? (
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-[color:var(--rule)] bg-[color:var(--rule)] sm:mt-12 sm:grid-cols-4">
            {content.stats.map((stat, index) => (
              <div key={`${stat.label}-${index}`} className="bg-ink/85 px-4 py-4 backdrop-blur-sm sm:px-5 sm:py-5">
                <dt className="text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">
                  {stat.label}
                </dt>
                <dd className="mt-1 display-sm tabular text-bone">{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {/* --------------------------------------------------- the work strip */}
        {/*
          Proof inside the first screen, before any scroll. This is the single
          highest-value motion on the page: it answers "is this any good?"
          without asking the visitor to do anything.
        */}
        {strip.length > 0 ? (
          <div className="relative mt-10 -mx-5 sm:mt-12 lg:-mx-12">
            <div className="mb-3 flex items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
              <span className="text-[0.5625rem] uppercase tracking-wider3 text-bone-muted/70">
                Recent work
              </span>
              <a
                href="#work"
                className="link-accent text-[0.5625rem] uppercase tracking-wider3 text-bone-muted"
              >
                See all
              </a>
            </div>

            <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
              <div className="marquee items-stretch gap-3 py-1">
                <HeroStrip items={strip} />
                <HeroStrip items={strip} duplicate />
              </div>
            </div>
          </div>
        ) : null}

        {/* Scroll cue */}
        <div className="flex items-center justify-center pb-6 pt-8">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--rule-strong)] text-bone-muted">
            <ArrowDown className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>

      {/* Hero lightbox — one iframe, only after an explicit click. */}
      {playing && videoId ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/95 p-3 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Hero film"
          onClick={() => setPlaying(false)}
        >
          <button
            type="button"
            onClick={() => setPlaying(false)}
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--rule-strong)] bg-ink-950/80 text-bone"
            aria-label="Close video"
          >
            ✕
          </button>
          <div className="media-frame ratio-16-9 w-full max-w-5xl overflow-hidden">
            <iframe
              src={youTubeEmbedUrl(videoId, { autoplay: true }) ?? undefined}
              title="Hero film"
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}

/* ------------------------------------------------------------- work strip */

function HeroStrip({
  items,
  duplicate = false,
}: {
  items: HeroContent['strip'];
  duplicate?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-stretch gap-3" aria-hidden={duplicate || undefined}>
      {items.map((item, index) => (
        <a
          key={`${item.image}-${index}-${duplicate ? 'b' : 'a'}`}
          href={duplicate ? undefined : item.href}
          tabIndex={duplicate ? -1 : undefined}
          className="group relative block h-[104px] w-[164px] shrink-0 overflow-hidden bg-ink-850 sm:h-[124px] sm:w-[196px]"
        >
          <SmartImage
            src={item.image}
            alt={duplicate ? '' : item.label || 'Selected work'}
            className="h-full w-full"
            imgClassName="object-cover opacity-80 transition-all duration-[900ms] ease-editorial group-hover:scale-[1.05] group-hover:opacity-100"
            sizes="196px"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-ink-950/70 to-transparent" />
          {item.label ? (
            <span className="absolute bottom-2 left-2.5 right-2.5 truncate text-[0.5625rem] uppercase tracking-wider2 text-bone/85">
              {item.label}
            </span>
          ) : null}
        </a>
      ))}
    </div>
  );
}

/* --------------------------------------------------------------- fallback */

function HeroBackdropFallback() {
  return (
    <div className="h-full w-full bg-ink-950">
      <div
        className="h-full w-full opacity-[0.55]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 12%, rgba(245,225,74,0.10), transparent 55%), radial-gradient(circle at 82% 78%, rgba(242,240,235,0.06), transparent 46%)',
        }}
      />
    </div>
  );
}
