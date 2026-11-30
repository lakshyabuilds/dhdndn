'use client';

import { useEffect, useRef, useState } from 'react';

import { SmartImage } from '@/components/ui/smart-image';
import { parseYouTubeId, youTubeEmbedUrl, resolveThumbnail } from '@/lib/youtube';
import type { Hero as HeroContent, SiteSettings } from '@/lib/types';

/**
 * Hero, to their reference.
 *
 * Their structure: the nav sits at the top, then one full-bleed piece of
 * media fills the rest of the first screen, with the headline and a single
 * button centred on top of it. No cards, no index numbers, no stat strips,
 * no scroll cue ornament. One image, one sentence, one action.
 *
 * Motion: the media breathes slowly (26s push-in). If the CMS supplies a
 * loop it fades in after buffering — never blocking first paint, never with
 * sound, never on save-data.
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

  const primaryLabel = content.primaryCta.label || settings.heroButtonText || 'Start a project';
  const primaryHref = settings.heroButtonDestination || '#inquiry';

  const loop = content.backgroundLoop?.trim();
  const wantsLoop = Boolean(loop) && content.backgroundMotion !== 'still';

  const isExternal = (href: string) => /^(https?:|mailto:|tel:)/i.test(href);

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
      video.load();
      return;
    }

    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    const w = window as IdleWindow;
    if (w.requestIdleCallback) w.requestIdleCallback(() => video.load(), { timeout: 2200 });
    else window.setTimeout(() => video.load(), 1200);
  }, [wantsLoop, content.backgroundMotion, loop]);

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
    <section id="top" className="relative bg-ink">
      {/*
        Full-bleed media block. On their site this sits directly under the nav
        and fills the viewport; on a phone it is roughly 4:5, which keeps the
        headline legible without a huge black band below it.
      */}
      <div className="relative h-[86svh] min-h-[34rem] w-full overflow-hidden sm:h-[92svh]">
        {poster ? (
          <SmartImage
            src={poster}
            srcMobile={settings.heroBackgroundPosterMobile || undefined}
            alt=""
            className="absolute inset-0 h-full w-full"
            imgClassName="hero-breathe object-cover object-center"
            priority
            sizes="100vw"
          />
        ) : (
          <HeroFallback />
        )}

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

        {/* Scrim: just enough to hold white type over any frame. */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/35 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_10%,rgba(5,5,6,0.55)_85%)]" />

        {/* --------------------------------------------------------- content */}
        <div className="relative flex h-full items-center justify-center px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="display-xl text-balance text-bone [text-shadow:0_2px_40px_rgba(0,0,0,0.5)]">
              {headline}
            </h1>

            {supporting ? (
              <p className="mx-auto mt-4 max-w-xl text-balance text-[0.9375rem] leading-relaxed text-bone-soft/90 sm:mt-5 sm:text-lg">
                {supporting}
              </p>
            ) : null}

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row">
              {content.primaryCta.enabled && primaryLabel ? (
                <a
                  href={primaryHref}
                  className="btn w-full bg-banana text-ink hover:bg-banana-light sm:w-auto"
                  {...(isExternal(primaryHref)
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  {primaryLabel}
                </a>
              ) : null}

              {videoId ? (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  className="btn-ghost w-full sm:w-auto"
                >
                  Watch the reel
                </button>
              ) : null}
            </div>

            {content.trustLine ? (
              <p className="mx-auto mt-5 max-w-md text-[0.75rem] leading-relaxed text-bone-muted/80">
                {content.trustLine}
              </p>
            ) : null}
          </div>
        </div>
      </div>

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
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-pill bg-bone text-ink"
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

function HeroFallback() {
  return (
    <div className="absolute inset-0 bg-ink-950">
      <div
        className="h-full w-full"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 20%, rgba(245,225,74,0.10), transparent 60%), radial-gradient(circle at 80% 80%, rgba(242,240,235,0.05), transparent 50%)',
        }}
      />
    </div>
  );
}
