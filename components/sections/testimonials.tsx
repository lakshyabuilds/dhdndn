'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { SectionHead } from '@/components/sections/section-head';
import { SmartImage } from '@/components/ui/smart-image';
import type { SectionSetting, Testimonial } from '@/lib/types';

/**
 * Client reviews.
 *
 * Two cards side by side on desktop, a snap rail on mobile with arrows and a
 * progress bar. Never auto-advances: a review that scrolls itself is a review
 * nobody reads. The bar reflects real scroll position, so it stays honest
 * whether the visitor swiped, dragged the bar's track or tapped an arrow.
 *
 * With no genuine reviews in the CMS the section renders nothing at all. It is
 * never filled with invented quotes — the brief is explicit about that, and a
 * single fabricated testimonial would undermine every real claim on the page.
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
    <section id="testimonials" className="py-[var(--section-y)]">
      <SectionHead
        eyebrow={section?.eyebrow || 'Client reviews'}
        heading={section?.heading || 'Trusted by the teams we work with.'}
        description={section?.description}
        glow
      />

      {/* Same container discipline as the portfolio: full-bleed rail on a
          phone, shared shell on desktop. */}
      <div className="shell mt-10">
        <div
          ref={railRef}
          className="rail -mx-5 gap-4 px-5 lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-5 lg:overflow-visible lg:px-0"
          role="group"
          aria-label="Client reviews"
        >
        {testimonials.map((item, index) => (
          <article
            key={item.slug}
            data-card
            data-reveal
            data-reveal-delay={Math.min(index * 40, 200)}
            className="rail-item w-[85%] max-w-[24rem] shrink-0 sm:w-[46%] lg:w-auto lg:max-w-none"
          >
            <div className="card flex h-full flex-col p-6 lg:p-8">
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

              <blockquote className="mt-5 text-[0.9375rem] leading-relaxed text-white/85 lg:text-base">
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
      </div>

      {testimonials.length > 1 ? (
        <div className="shell mt-6 flex items-center gap-3 lg:mt-8">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous review"
            disabled={progress <= 0.01}
            className="icon-btn disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>

          <div
            className="h-1 flex-1 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-label="Review scroll position"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <span
              className="block h-full rounded-full bg-banana transition-[width] duration-200"
              style={{ width: `${Math.max(12, progress * 100)}%`, marginLeft: `${progress * (100 - Math.max(12, progress * 100))}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next review"
            disabled={progress >= 0.99}
            className="icon-btn disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ) : null}
    </section>
  );
}
