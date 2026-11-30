'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play } from 'lucide-react';

import { MediaBox } from '@/components/ui/media';
import { SectionHead } from '@/components/sections/section-head';
import { VideoModal } from '@/components/ui/video-modal';
import { isPortrait } from '@/lib/media';
import type { Category, PortfolioItem, SectionSetting } from '@/lib/types';

/**
 * Work.
 *
 * Desktop is a three-column mosaic; wide screens get four. Mobile is a
 * snapping rail at 80vw so the next card peeks in and the shelf reads as
 * scrollable without an arrow.
 *
 * Cards are no longer one tall shape. Each project's poster ratio comes from
 * the CMS, so a 16:9 cinematic spot stays wide and a 9:16 UGC ad stays
 * vertical — without a container that forces every project into a column.
 * Portrait cards are height-capped so a phone shows a card, not a screenful.
 *
 * No project opens an empty player: `onOpen` is only wired when the project
 * actually has a playable source.
 */
export function Portfolio({
  section,
  items,
  categories,
  columns = '3',
  cardWidth = 80,
}: {
  section?: SectionSetting;
  items: PortfolioItem[];
  categories: Category[];
  columns?: '3' | '4';
  /** Percent of the phone viewport one card takes. Keep 70–88 so the next card peeks. */
  cardWidth?: number;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('all');
  const [playing, setPlaying] = useState<PortfolioItem | null>(null);

  const chips = useMemo(() => {
    const used = new Set(items.map((item) => item.category).filter(Boolean));
    return [
      { slug: 'all', name: 'All' },
      ...categories
        .filter((category) => used.has(category.slug))
        .map((category) => ({ slug: category.slug, name: category.name })),
    ];
  }, [categories, items]);

  const shown = useMemo(
    () => (active === 'all' ? items : items.filter((item) => item.category === active)),
    [active, items]
  );

  const playable = useCallback(
    (item: PortfolioItem) => item.displayMode === 'video' && Boolean(item.videoUrl.trim()),
    []
  );

  useEffect(() => {
    railRef.current?.scrollTo({ left: 0 });
    document.dispatchEvent(new Event('techiral:scan'));
  }, [active]);

  if (items.length === 0) return null;

  return (
    <section id="work" className="overflow-hidden py-[var(--section-y)]">
      <SectionHead
        eyebrow={section?.eyebrow || 'Our work'}
        heading={section?.heading || 'Creatives built around one buyer pain point.'}
        description={section?.description}
        glow
      />

      {chips.length > 2 ? (
        <div className="shell">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 pt-7 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
            {chips.map((chip) => {
              const isActive = active === chip.slug;
              return (
                <button
                  key={chip.slug}
                  type="button"
                  onClick={() => setActive(chip.slug)}
                  aria-pressed={isActive}
                  className={`${isActive ? 'chip-active' : 'chip-idle'} min-h-11 shrink-0`}
                >
                  {chip.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/*
        Mobile is a full-bleed snapping rail: `-mx` is unnecessary because the
        section already clips, and the first card needs to sit 20px from the
        edge while the next peeks in. Desktop hands width control back to the
        shared container so the grid lines up with every other section instead
        of repeating the container maths locally.
      */}
      <div className="shell mt-8">
        <div
          ref={railRef}
          className={`rail -mx-5 gap-4 px-5 lg:mx-0 lg:grid lg:auto-rows-auto lg:gap-5 lg:overflow-visible lg:px-0 ${
            columns === '4' ? 'lg:grid-cols-3 xl:grid-cols-4' : 'lg:grid-cols-3'
          }`}
          role="list"
          aria-label="Portfolio projects"
        >
        {shown.map((item, index) => {
          const portrait = isPortrait(item.posterRatio);
          const canPlay = playable(item);

          return (
            <article
              key={item.slug}
              data-reveal
              data-reveal-delay={Math.min(index * 40, 200)}
              role="listitem"
              /* The width travels as a custom property so the mobile rule can
                 read it while desktop stays grid-controlled. */
              style={{ ['--rail-card-w' as string]: `${cardWidth}vw` }}
              className={`rail-item rail-card max-w-[360px] shrink-0 lg:max-w-none ${
                /* A landscape project earns two columns on desktop so the grid
                   does not leave a wide asset in a narrow cell. */
                portrait
                  ? ''
                  : columns === '4'
                    ? 'lg:col-span-2 xl:col-span-2'
                    : 'lg:col-span-2'
              }`}
            >
              <div className="group card h-full overflow-hidden">
                <div className="relative">
                  <MediaBox
                    src={item.thumbnail || item.poster}
                    alt={item.alt || item.title}
                    ratio={item.posterRatio}
                    fit={item.thumbnailFit}
                    focusX={item.focusX}
                    focusY={item.focusY}
                    sizes="(max-width: 768px) 80vw, (max-width: 1280px) 30vw, 22vw"
                    className="!rounded-none"
                    pendingLabel="Thumbnail pending"
                  >
                    {/* Gradient + play affordance live inside the media box so
                        the button is always centred in the frame, whatever the
                        ratio, and never drifts over the caption. */}
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-80" />

                    {canPlay ? (
                      <button
                        type="button"
                        onClick={() => setPlaying(item)}
                        aria-label={`Play ${item.title}`}
                        className="absolute inset-0 flex h-full w-full items-center justify-center focus-visible:outline-none"
                      >
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-black shadow-xl transition-transform duration-300 ease-glide group-hover:scale-110">
                          <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden />
                        </span>
                      </button>
                    ) : (
                      <span className="absolute left-3 top-3 rounded-pill bg-black/70 px-2.5 py-1 text-[0.625rem] font-medium uppercase tracking-wide text-white/55 backdrop-blur-sm">
                        Film pending
                      </span>
                    )}

                    {item.duration ? (
                      <span className="absolute bottom-3 right-3 rounded-pill bg-black/70 px-2 py-0.5 text-[0.625rem] font-medium text-white/90 backdrop-blur-sm">
                        {item.duration}
                      </span>
                    ) : null}
                  </MediaBox>
                </div>

                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-[0.9375rem] font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 truncate text-[0.75rem] text-text-muted">
                      {[item.client, categoryName(categories, item.category)]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  {item.badges.length > 0 ? (
                    <span className="badge-accent shrink-0">{item.badges[0]}</span>
                  ) : null}
                </div>

                {item.summary ? (
                  <p className="line-clamp-2 px-4 pb-4 text-[0.75rem] leading-relaxed text-text-dim">
                    {item.summary}
                  </p>
                ) : null}
              </div>
            </article>
          );
        })}
        </div>
      </div>

      {playing ? (
        <VideoModal
          item={playing}
          onClose={() => setPlaying(null)}
        />
      ) : null}
    </section>
  );
}

function categoryName(categories: Category[], slug: string): string {
  return categories.find((category) => category.slug === slug)?.name ?? '';
}
