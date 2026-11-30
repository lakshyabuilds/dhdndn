'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { VideoPlayer } from '@/components/video/video-player';
import { parseYouTubeId, resolveThumbnail } from '@/lib/youtube';
import type { Hero as HeroContent, SiteSettings } from '@/lib/types';

/**
 * Hero.
 *
 * A wall of finished work in the first screen — nine tiles, mixed source
 * ratios cropped to fill, two columns drifting a few pixels in opposite
 * directions. The headline sits on top. Nine pieces of work are visible before
 * a single word of copy is read, which is the whole argument the competitor
 * makes and the reason their page feels like a studio rather than a template.
 *
 * Performance contract, because this is the first thing on a phone:
 *  - tiles are plain <img> at 33vw, first three eager, the rest lazy
 *  - no video is fetched unless the CMS explicitly configures a loop
 *  - no scroll listener, no animation library
 *  - if a tile fails, the wall degrades to a poster, then to flat ink
 */
export function Hero({
  content,
  settings,
}: {
  content: HeroContent;
  settings: SiteSettings;
}) {
  const [reelOpen, setReelOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const videoId = parseYouTubeId(content.videoUrl || settings.heroVideoUrl);

  const headline = content.hook || content.headline || settings.heroHeadline;
  const supporting = content.subheadline || settings.heroSupportingText;
  const primaryLabel = content.primaryCta.label || settings.heroButtonText || 'Start a project';
  const primaryHref = settings.heroButtonDestination || '#inquiry';
  const isExternal = (href: string) => /^(https?:|mailto:|tel:)/i.test(href);

  const tiles = content.strip;
  const loop = content.backgroundLoop.trim();
  const wantsLoop = Boolean(loop) && content.backgroundMotion !== 'still';

  /* The wall fades in on the first frame after mount. Starting at opacity 0
     and flipping in CSS means the transition paints once, rather than the
     browser animating a class that was already applied. */
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  /* A background loop is opt-in and deferred: it must never compete with the
     tiles for bandwidth on a first visit. */
  useEffect(() => {
    if (!wantsLoop) return;

    type NetInfo = { saveData?: boolean; effectiveType?: string };
    const connection = (navigator as Navigator & { connection?: NetInfo }).connection;
    if (connection?.saveData) return;
    if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) return;

    const video = videoRef.current;
    if (!video) return;

    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    const w = window as IdleWindow;
    if (content.backgroundMotion === 'loop') {
      video.load();
    } else if (w.requestIdleCallback) {
      w.requestIdleCallback(() => video.load(), { timeout: 2200 });
    } else {
      window.setTimeout(() => video.load(), 1200);
    }
  }, [wantsLoop, content.backgroundMotion]);

  return (
    <section id="top" className="relative isolate bg-ink">
      <div className="relative h-[92svh] min-h-[34rem] w-full overflow-hidden">
        {/* ------------------------------------------------------- the wall */}
        {tiles.length > 0 ? (
          <div
            className={`absolute inset-0 grid grid-cols-3 gap-[3px] transition-opacity duration-700 ease-editorial ${
              mounted ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden
          >
            {tiles.slice(0, 9).map((tile, index) => {
              const drift = index % 3 === 0 ? 'mosaic-drift-a' : index % 3 === 1 ? 'mosaic-drift-b' : '';
              return (
                <div key={`${tile.image}-${index}`} className={`relative overflow-hidden bg-ink-850 ${drift}`}>
                  <SmartImage
                    src={tile.image}
                    alt=""
                    className="absolute inset-0 h-full w-full"
                    imgClassName="object-cover"
                    sizes="33vw"
                    /* Only the first row blocks first paint; the rest stream in.
                       The old build lazy-loaded every tile and then faded the
                       whole wall in on a timer, so the hero was blank on a
                       slow phone. */
                    priority={index < 3}
                  />
                </div>
              );
            })}
          </div>
        ) : null}

        {/* --------------------------------------------------- optional loop */}
        {wantsLoop ? (
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              mounted ? 'opacity-100' : 'opacity-0'
            }`}
            src={loop}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden
            tabIndex={-1}
          />
        ) : null}

        {/* Scrim: dark enough for white type, light enough to keep the work
            legible behind it. This balance is the whole trick. */}
        <div className="absolute inset-0 bg-ink/50" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/30 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,transparent_18%,rgba(5,5,6,0.55)_88%)]" />

        {/* --------------------------------------------------------- content */}
        <div className="relative flex h-full items-center justify-center px-5 sm:px-8">
          <div className="mx-auto max-w-4xl text-center">
            {content.eyebrow ? (
              <p className="mb-5 inline-flex items-center gap-2 rounded-pill border border-white/12 bg-ink-950/40 px-3.5 py-1.5 text-[0.6875rem] font-medium text-bone-soft backdrop-blur-md">
                <span className="accent-dot" />
                {content.eyebrow}
              </p>
            ) : null}

            <h1 className="display-xl text-balance text-bone [text-shadow:0_2px_48px_rgba(0,0,0,0.7)]">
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
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : null}

              {videoId ? (
                <button
                  type="button"
                  onClick={() => setReelOpen(true)}
                  className="btn-ghost w-full sm:w-auto"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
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

      {reelOpen && videoId ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/92 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Showreel"
          onClick={() => setReelOpen(false)}
        >
          <div className="w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
            <VideoPlayer
              videoUrl={content.videoUrl || settings.heroVideoUrl}
              thumbnail={resolveThumbnail({
                uploaded: content.poster,
                videoUrl: content.videoUrl || settings.heroVideoUrl,
                quality: 'maxres',
              })}
              title={`${settings.brandName} showreel`}
              aspectRatio="16:9"
              thumbQuality="maxres"
              caption={settings.brandName}
            />
            <button
              type="button"
              onClick={() => setReelOpen(false)}
              className="mt-3 w-full rounded-pill border border-white/15 py-2.5 text-xs text-bone-dim hover:bg-white/[0.05]"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
