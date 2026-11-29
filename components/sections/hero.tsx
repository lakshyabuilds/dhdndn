'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUpRight, Play } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { parseYouTubeId, youTubeEmbedUrl, resolveThumbnail } from '@/lib/youtube';
import type { Hero as HeroContent, SiteSettings } from '@/lib/types';

/**
 * Opening frame.
 *
 * The poster (a CMS upload, or the YouTube still) is the only thing loaded on
 * first paint. Pressing play swaps in a single privacy-enhanced iframe.
 * There is no autoplaying background video, by design: it is the difference
 * between a 0.6 s first screen and a 6 s one on mobile data.
 */
export function Hero({
  content,
  settings,
}: {
  content: HeroContent;
  settings: SiteSettings;
}) {
  const [playing, setPlaying] = useState(false);

  const videoId = parseYouTubeId(content.videoUrl || settings.heroVideoUrl);
  const poster =
    content.poster?.trim() ||
    settings.heroBackgroundPoster?.trim() ||
    resolveThumbnail({ videoUrl: content.videoUrl || settings.heroVideoUrl, quality: 'maxres' }) ||
    '';

  const headline = content.headline || settings.heroHeadline;
  const supporting = content.subheadline || settings.heroSupportingText;

  const primaryLabel = content.primaryCta.label || settings.heroButtonText || 'Start a Project';
  const primaryHref = settings.heroButtonDestination || '#inquiry';

  const isExternal = (href: string) => /^(https?:\/\/|mailto:|tel:)/i.test(href);

  return (
    <section id="top" className="relative isolate overflow-hidden bg-ink">
      {/* ---------------------------------------------------------- backdrop */}
      <div className="absolute inset-0 -z-10">
        {poster ? (
          <SmartImage
            src={poster}
            srcMobile={settings.heroBackgroundPosterMobile || undefined}
            alt=""
            className="h-full w-full"
            imgClassName="object-cover object-center opacity-[0.5] sm:opacity-55"
            priority
            sizes="100vw"
          />
        ) : (
          <HeroBackdropFallback />
        )}

        {/* Cinematic grade: dark at the base, lighter at the top, vignetted. */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/55 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_0%,rgba(5,5,6,0.55)_72%,#050506_100%)]" />
      </div>

      <div className="shell flex min-h-[100svh] flex-col justify-end pb-10 pt-[calc(var(--header-h)+3rem)] sm:pb-14 lg:min-h-[96svh]">
        {/* Eyebrow + availability */}
        <div className="mb-auto flex items-center gap-3">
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
        <div className="max-w-5xl">
          <h1 className="display-xl text-bone [text-shadow:0_2px_40px_rgba(5,5,6,0.55)]">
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
        <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center sm:gap-4">
          {content.primaryCta.enabled && primaryLabel ? (
            <a
              href={primaryHref}
              className="btn bg-banana text-ink hover:bg-banana-light w-full sm:w-auto"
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
        {/* The highest-leverage copy on the page: what happens if they click. */}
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

        {/* ------------------------------------------------------- stats strip */}
        {content.stats.length > 0 ? (
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-[color:var(--rule)] bg-[color:var(--rule)] sm:mt-14 sm:grid-cols-4">
            {content.stats.map((stat, index) => (
              <div key={`${stat.label}-${index}`} className="bg-ink/85 px-4 py-4 backdrop-blur-sm sm:px-5 sm:py-5">
                <dt className="text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">
                  {stat.label}
                </dt>
                <dd className="mt-1 display-sm tabular text-bone">{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.5625rem] uppercase tracking-wider3 text-bone-muted/70 sm:mt-14">
            <span>Cinematic commercials</span>
            <span className="h-1 w-1 bg-banana/60" />
            <span>AI UGC</span>
            <span className="h-1 w-1 bg-banana/60" />
            <span>Product films</span>
            <span className="h-1 w-1 bg-banana/60" />
            <span>Multi-format masters</span>
          </div>
        )}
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
          <div
            className="relative w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-video w-full overflow-hidden rounded-sm bg-black">
              <iframe
                src={
                  youTubeEmbedUrl(content.videoUrl || settings.heroVideoUrl, {
                    autoplay: true,
                    muted: false,
                  }) ?? undefined
                }
                title={headline || 'Techiral hero film'}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <button
              type="button"
              onClick={() => setPlaying(false)}
              className="mt-3 ml-auto flex items-center gap-2 text-[0.6875rem] uppercase tracking-wider2 text-bone-muted transition-colors hover:text-bone"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/**
 * When no poster exists, the hero still has to feel intentional.
 * A graphite arc-carbon backdrop is rendered entirely in CSS — no asset,
 * no stock photography.
 */
function HeroBackdropFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink-950">
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_-10%,#1d1d23_0%,#0c0c0f_48%,#050506_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[62%] bg-[radial-gradient(ellipse_at_50%_120%,rgba(242,240,235,0.09)_0%,transparent_62%)]" />
      {/* converging perspective lines — a set, not a gradient */}
      <div
        className="absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage:
            'linear-gradient(90deg, transparent 0, transparent calc(50% - 0.5px), #F2F0EB calc(50% - 0.5px), #F2F0EB calc(50% + 0.5px), transparent calc(50% + 0.5px)), repeating-linear-gradient(0deg, transparent 0 79px, rgba(242,240,235,0.28) 79px 80px)',
          maskImage: 'linear-gradient(to bottom, transparent 8%, black 62%, black 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 8%, black 62%, black 100%)',
        }}
      />
    </div>
  );
}
