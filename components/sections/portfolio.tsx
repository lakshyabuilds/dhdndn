'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { SectionHead } from '@/components/sections/section-head';
import { SmartImage } from '@/components/ui/smart-image';
import { VideoPlayer } from '@/components/ui/video-player';
import type { Category, PortfolioItem, SectionSetting } from '@/lib/types';

/**
 * Work.
 *
 * A horizontal card rail with category filters — the reference's signature
 * interaction. Categories come from the CMS collection, so adding one there
 * adds a chip here; nothing is hardcoded.
 *
 * The rail is native CSS scroll-snap, not a JS carousel. That means:
 *   - vertical page scrolling is never intercepted
 *   - momentum and snapping are the platform's, so they feel native on Android
 *   - no drag library, no scroll listener
 * Filtering re-renders the rail and asks the reveal observer to rescan.
 */
export function Portfolio({
  section,
  items,
  categories,
}: {
  section?: SectionSetting;
  items: PortfolioItem[];
  categories: Category[];
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('all');

  /* Only categories that are published AND actually have work, so a filter
     can never produce an empty rail. */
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

  /* Reset the rail to the first card when the filter changes, and let the
     reveal observer pick up the new nodes. */
  useEffect(() => {
    railRef.current?.scrollTo({ left: 0 });
    document.dispatchEvent(new Event('techiral:scan'));
  }, [active]);

  if (items.length === 0) return null;

  return (
    <section id="work" className="overflow-hidden">
      <SectionHead
        eyebrow={section?.eyebrow || 'Our work'}
        heading={section?.heading || 'Creatives built around one buyer pain point.'}
        description={section?.description}
        glow
      />

      {chips.length > 2 ? (
        <div className="no-scrollbar -mx-0 flex gap-2 overflow-x-auto px-5 pb-1 sm:justify-center sm:px-0">
          {chips.map((chip) => {
            const isActive = active === chip.slug;
            return (
              <button
                key={chip.slug}
                type="button"
                onClick={() => setActive(chip.slug)}
                aria-pressed={isActive}
                className={isActive ? 'chip-active' : 'chip-idle'}
              >
                {chip.name}
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        ref={railRef}
        className="rail mt-7 gap-3 px-5 sm:justify-center sm:px-8"
        role="group"
        aria-label="Portfolio"
      >
        {shown.map((item, index) => (
          <article
            key={item.slug}
            data-reveal
            data-reveal-delay={Math.min(index * 40, 200)}
            className="rail-item w-[78%] max-w-[22rem] shrink-0 sm:w-[44%] lg:w-[26%]"
          >
            <div className="card h-full overflow-hidden">
              <VideoPlayer
                videoUrl={item.videoUrl}
                poster={item.thumbnail}
                title={item.title}
                aspect={item.aspect}
                duration={item.duration}
                className="!rounded-none"
              />

              <div className="p-4">
                {item.badges.length > 0 ? (
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {item.badges.map((badge, badgeIndex) => (
                      <span
                        key={`${badge}-${badgeIndex}`}
                        className={badgeIndex === 0 ? 'badge-accent' : 'badge'}
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                ) : null}

                <h3 className="text-[0.9375rem] font-bold text-white">{item.title}</h3>
                {item.client ? (
                  <p className="mt-0.5 text-[0.75rem] text-text-muted">{item.client}</p>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
