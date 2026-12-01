'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';

import { MediaBox } from '@/components/ui/media';
import { VideoModal } from '@/components/ui/video-modal';
import { parseVideoSource } from '@/lib/video';
import type { CaseStudy, PortfolioItem } from '@/lib/types';

/**
 * Case study.
 *
 * Two columns on desktop: the film on the left at 16:9 (overridable in the
 * CMS), the Brief / Challenge / What we made / Result reading column on the
 * right. Stacked on mobile, film first.
 *
 * The film opens in the same modal as the portfolio, so there is one player
 * behaviour to maintain and one place where scroll lock and focus live.
 */
export function CaseStudySection({ study }: { study?: CaseStudy }) {
  const [open, setOpen] = useState(false);
  if (!study) return null;

  const hasVideo = parseVideoSource(study.videoUrl).kind !== 'none';
  const blocks = [
    { label: 'Brief', body: study.brief },
    { label: 'Challenge', body: study.challenge },
    { label: 'What we made', body: study.made },
    { label: 'Result', body: study.result },
  ].filter((block) => block.body);

  /* The modal expects a portfolio-shaped object; the case study only needs
     the fields it actually reads. */
  const asItem: PortfolioItem = {
    slug: study.slug,
    title: study.title,
    client: study.client,
    category: study.category,
    summary: study.description,
    thumbnail: study.poster,
    poster: study.poster,
    videoUrl: study.videoUrl,
    duration: study.duration,
    posterRatio: study.ratio,
    videoRatio: study.ratio,
    thumbnailFit: 'cover',
    provider: 'auto',
    displayMode: 'video',
    badges: [],
    focusX: 50,
    focusY: 50,
    alt: study.title,
    featured: false,
    published: true,
    displayOrder: 0,
  };

  return (
    <section id="case-study" className="py-[var(--section-y)]">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start lg:gap-12">
          {/* ------------------------------------------------------------ media */}
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <MediaBox
              src={study.poster}
              alt={study.title}
              ratio={study.ratio}
              sizes="(max-width: 1024px) 100vw, 55vw"
              pendingLabel="Case study film pending"
              priority
            >
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

              {hasVideo ? (
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3"
                  aria-label={`Watch ${study.title}`}
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-banana text-banana-ink shadow-xl transition-transform duration-300 group-hover:scale-105 active:scale-95">
                    <Play className="ml-1 h-6 w-6 fill-current" aria-hidden />
                  </span>
                  <span className="flex items-center gap-2 rounded-pill bg-black/60 px-4 py-1.5 text-[0.8125rem] font-medium text-white backdrop-blur-sm">
                    Watch the film
                    {study.duration ? (
                      <span className="text-white/60">{study.duration}</span>
                    ) : null}
                  </span>
                </button>
              ) : (
                <span className="absolute bottom-3 left-3 rounded-pill bg-black/70 px-2.5 py-1 text-[0.6875rem] text-white/60 backdrop-blur-sm">
                  Film in production
                </span>
              )}
            </MediaBox>
          </div>

          {/* ------------------------------------------------------------ copy */}
          <div>
            <span className="eyebrow">
              {study.category ? `Case study · ${study.category}` : 'Case study'}
            </span>
            <h2 className="mt-3 display-md text-balance text-white">{study.title}</h2>
            {study.description ? <p className="lede mt-3 max-w-xl">{study.description}</p> : null}

            {blocks.length > 0 ? (
              <div className="relative mt-8 overflow-hidden rounded-panel border border-white/[0.09] bg-base-card p-6 sm:p-8">
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
                  style={{ background: 'linear-gradient(to top, rgba(255,225,53,0.09), transparent)' }}
                  aria-hidden
                />
                <dl className="relative space-y-6">
                  {blocks.map((block) => (
                    <div key={block.label}>
                      <dt className="text-[0.6875rem] font-bold uppercase tracking-wider text-banana">
                        {block.label}
                      </dt>
                      <dd className="mt-2 text-[0.9375rem] leading-relaxed text-white/80">
                        {block.body}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {open ? <VideoModal item={asItem} onClose={() => setOpen(false)} /> : null}
    </section>
  );
}
