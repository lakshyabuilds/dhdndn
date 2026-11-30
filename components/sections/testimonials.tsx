'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { SectionHead } from '@/components/sections/section-head';
import { SmartImage } from '@/components/ui/smart-image';
import type { SectionSetting, Testimonial } from '@/lib/types';

/**
 * Client reviews.
 *
 * A snap rail with arrow controls and a progress bar. The progress bar reflects
 * the real scroll position rather than a fixed step, so it stays honest whether
 * the visitor swiped or tapped an arrow.
 */
export function Testimonials({
  section,
  testimonials,
}: {
  section?: SectionSetting;
  testimonials: Testimonial[];
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const update = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth;
    setProgress(max <= 0 ? 0 : Math.min(1, Math.max(0, rail.scrollLeft / max)));
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    update();
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      rail.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  const step = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.querySelector<HTMLElement>('[data-card]');
    const width = card ? card.offsetWidth + 12 : rail.clientWidth * 0.85;
    rail.scrollBy({ left: direction * width, behavior: 'smooth' });
  };

  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="">
      <SectionHead
        eyebrow={section?.eyebrow || 'Client reviews'}
        heading={section?.heading || 'Trusted by the teams we work with.'}
        description={section?.description}
        glow
      />

      <div
        ref={railRef}
        className="rail mt-8 gap-3 px-5 sm:px-8"
        role="group"
        aria-label="Client reviews"
      >
        {testimonials.map((item, index) => (
          <article
            key={item.slug}
            data-card
            data-reveal
            data-reveal-delay={Math.min(index * 40, 200)}
            className="rail-item w-[85%] max-w-[24rem] shrink-0 sm:w-[46%]"
          >
            <div className="card flex h-full flex-col p-5">
              <div className="flex items-center gap-2">
                {item.logo ? (
                  <SmartImage
                    src={item.logo}
                    alt={item.platform || 'Review platform'}
                    className="h-5 w-auto"
                    imgClassName="object-contain"
                  />
                ) : null}
                {item.platform ? (
                  <span className="text-[0.6875rem] font-medium text-text-muted">
                    {item.platform}
                  </span>
                ) : null}
              </div>

              <blockquote className="mt-4 text-[0.875rem] leading-relaxed text-white/85">
                “{item.quote}”
              </blockquote>

              <div className="mt-auto pt-4">
                {item.name ? (
                  <p className="text-[0.75rem] font-medium text-white">{item.name}</p>
                ) : null}
                <p className="text-[0.6875rem] text-text-dim">
                  {[item.company, item.category].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {testimonials.length > 1 ? (
        <div className="mx-auto mt-5 flex max-w-md items-center gap-3 px-5 sm:px-0">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous review"
            className="icon-btn"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden>
            <span
              className="block h-full rounded-full bg-banana transition-[width] duration-200"
              style={{ width: `${Math.max(12, progress * 100)}%`, marginLeft: `${progress * (100 - Math.max(12, progress * 100))}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next review"
            className="icon-btn"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
