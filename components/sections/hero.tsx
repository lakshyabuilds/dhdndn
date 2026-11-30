'use client';

import { useEffect, useRef, useState } from 'react';

import { SmartImage } from '@/components/ui/smart-image';
import { parseYouTubeId, youTubeEmbedUrl, resolveThumbnail } from '@/lib/youtube';
import type { Hero as HeroContent, SiteSettings } from '@/lib/types';

/**
 * Hero — the mosaic, then the claim.
 *
 * This is the structural idea their site gets right and most studios miss:
 * the first screen is not one photograph, it is a *wall of finished work*.
 * Nine tiles, mixed orientations, filling the frame edge to edge. The
 * headline sits on top. The visitor sees nine commercials before reading a
 * single adjective, which answers "is this any good?" with no words at all.
 *
 * The mosaic is server-rendered from the CMS strip, so it is in the first
 * paint. Each tile is lazy except the first three. If the strip is empty we
 * fall back to one full-bleed still, never to nothing.
 */
export function Hero({
  content,
  settings,
}: {
  content: HeroContent;
  settings: SiteSettings;
}) {
  const [playing, setPlaying] = useState(false);
  const [mosaicReady, setMosaicReady] = useState(false);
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
  const isExternal = (href: string) => /^(https?:|mailto:|tel:)/i.test(href);

  const loop = content.backgroundLoop?.trim();
  const wantsLoop = Boolean(loop) && content.backgroundMotion !== 'still';
  const tiles = content.strip;

  useEffect(() => {
    // Reveal the mosaic on the next frame so the fade-in is perceptible
    // rather than happening before the browser has painted.
    const id = window.requestAnimationFrame(() => setMosaicReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!wantsLoop) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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

  return (
    <section id="top" className="relative isolate bg-ink">
      <div className="relative h-[92svh] min-h-[36rem] w-full overflow-hidden">
        {/* ------------------------------------------------------- the mosaic */}
        {tiles.length > 0 ? (
          <div
            className={`absolute inset-0 grid grid-cols-3 gap-[3px] transition-opacity duration-1000 ease-editorial ${
              mosaicReady ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden
          >
            {/* Nine tiles. Mixed source ratios are cropped to fill, which is
                exactly what makes a wall of work read as a body of work. */}
            {tiles.slice(0, 9).map((tile, i) => {
              // Alternate rows drift at slightly different speeds so the wall
              // breathes. Pure CSS (see .mosaic-row in globals.css).
              const drift = i % 3 === 0 ? 'mosaic-drift-a' : i % 3 === 1 ? 'mosaic-drift-b' : '';
              return (
                <div
                  key={`${tile.image}-${i}`}
                  className={`relative overflow-hidden bg-ink-850 ${drift}`}
                >
                  <SmartImage
                    src={tile.image}
                    alt=""
                    className="absolute inset-0 h-full w-full"
                    imgClassName="object-cover"
                    sizes="33vw"
                  />
                </div>
              );
            })}
          </div>
        ) : poster ? (
          <div className="absolute inset-0">
            <SmartImage
              src={poster}
              srcMobile={settings.heroBackgroundPosterMobile || undefined}
              alt=""
              className="h-full w-full"
              imgClassName="hero-breathe object-cover object-center"
              priority
              sizes="100vw"
            />
          </div>
        ) : (
          <div className="absolute inset-0 bg-ink-950" />
        )}

        {/* Optional muted loop, layered over the wall once it can play. */}
        {wantsLoop ? (
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              mosaicReady ? 'opacity-100' : 'opacity-0'
            }`}
            src={loop}
            poster={poster || undefined}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden
            tabIndex={-1}
          />
        ) : null}

        {/* Scrim: dark enough for white type, light enough to keep the work
            visible behind it. This balance is the whole trick. */}
        <div className="absolute inset-0 bg-ink/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/40 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_20%,rgba(5,5,6,0.5)_90%)]" />

        {/* --------------------------------------------------------- content */}
        <div className="relative flex h-full items-center justify-center px-5 sm:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="display-xl text-balance text-bone [text-shadow:0_2px_48px_rgba(0,0,0,0.65)]">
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
