'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Quote } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import { parseYouTubeId, resolveThumbnail, youTubeEmbedUrl } from '@/lib/youtube';
import type { Testimonial, TestimonialsSection } from '@/lib/types';

/**
 * Testimonials, to their reference.
 *
 * Their pattern: a horizontally sliding row of quotes with left/right arrows
 * and a small position indicator underneath. It fits many testimonials in one
 * screen-height without a wall of cards.
 *
 * Three formats share one frame: written quote, screenshot (device shell),
 * video (click-to-load).
 */
export function Testimonials({
  content,
  testimonials,
}: {
  index: string;
  content: TestimonialsSection;
  testimonials: Testimonial[];
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const count = testimonials.length;

  const scrollTo = useCallback(
    (index: number) => {
      const rail = railRef.current;
      if (!rail) return;
      const clamped = Math.max(0, Math.min(count - 1, index));
      const card = rail.children[clamped] as HTMLElement | undefined;
      if (card) rail.scrollTo({ left: card.offsetLeft - rail.offsetLeft, behavior: 'smooth' });
    },
    [count]
  );

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const children = Array.from(rail.children) as HTMLElement[];
      let nearest = 0;
      let best = Infinity;
      children.forEach((child, i) => {
        const delta = Math.abs(child.offsetLeft - rail.offsetLeft - rail.scrollLeft);
        if (delta < best) {
          best = delta;
          nearest = i;
        }
      });
      setActive(nearest);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    rail.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      rail.removeEventListener('scroll', onScroll);
    };
  }, [count]);

  if (count === 0) return null;

  return (
    <section id="testimonials" className="section">
      <div className="shell">
        <SectionHeading
          align="center"
          eyebrow={content.eyebrow || 'Client reviews'}
          heading={content.heading || 'Trusted by the teams we work with.'}
          description={content.description}
        />
      </div>

      <div className="relative">
        <div
          ref={railRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-2 sm:px-8 lg:px-12"
        >
          {testimonials.map((item, i) => (
            <TestimonialCard key={item.slug} item={item} index={i} />
          ))}
          <div className="w-2 shrink-0" aria-hidden />
        </div>

        {count > 1 ? (
          <div className="mt-7 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => scrollTo(active - 1)}
              disabled={active === 0}
              className="flex h-10 w-10 items-center justify-center rounded-pill border border-white/[0.12] text-bone-muted transition-all duration-300 hover:border-white/30 hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5" aria-hidden>
              {testimonials.map((item, i) => (
                <span
                  key={item.slug}
                  className={`h-1 rounded-pill transition-all duration-300 ${
                    i === active ? 'w-6 bg-banana' : 'w-1.5 bg-bone/20'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollTo(active + 1)}
              disabled={active >= count - 1}
              className="flex h-10 w-10 items-center justify-center rounded-pill border border-white/[0.12] text-bone-muted transition-all duration-300 hover:border-white/30 hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Next testimonial"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function TestimonialCard({ item, index }: { item: Testimonial; index: number }) {
  const [playing, setPlaying] = useState(false);

  const videoId = item.format === 'video' ? parseYouTubeId(item.videoUrl) : null;
  const shot = item.format === 'screenshot' ? item.screenshot : '';

  return (
    <figure
      className="card flex w-[85vw] shrink-0 snap-start flex-col p-5 sm:w-[26rem] sm:p-6"
      data-reveal
      data-reveal-delay={Math.min(index * 60, 240)}
    >
      {shot ? (
        <div className="mb-4 overflow-hidden rounded-2xl border border-white/10 bg-ink-800 p-1.5">
          <SmartImage
            src={shot}
            alt={item.screenshotCaption || `Message from ${item.name || 'a client'}`}
            className="block w-full overflow-hidden rounded-xl"
            imgClassName="w-full object-cover"
            sizes="(max-width: 640px) 80vw, 400px"
          />
        </div>
      ) : null}

      {item.format === 'video' && videoId ? (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="media-frame grain group/vid relative block w-full ratio-16-9 overflow-hidden"
            aria-label={`Play testimonial from ${item.name}`}
          >
            <SmartImage
              src={item.photo || resolveThumbnail({ videoUrl: item.videoUrl, quality: 'maxres' })}
              alt=""
              className="absolute inset-0 h-full w-full"
              imgClassName="object-cover transition-transform duration-[900ms] ease-editorial group-hover/vid:scale-105"
              sizes="(max-width: 640px) 85vw, 400px"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-pill bg-bone/95 text-ink">
                <Play className="ml-0.5 h-4 w-4 fill-current" strokeWidth={0} />
              </span>
            </span>
          </button>

          {playing ? (
            <div
              className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/95 p-3 backdrop-blur-sm sm:p-8"
              role="dialog"
              aria-modal="true"
              aria-label={`Testimonial from ${item.name}`}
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
              <div className="media-frame ratio-16-9 w-full max-w-4xl">
                <iframe
                  src={youTubeEmbedUrl(item.videoUrl, { autoplay: true }) ?? undefined}
                  title={`Testimonial from ${item.name}`}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {item.quote ? (
        <blockquote className="flex-1">
          <Quote className="mb-2.5 h-4 w-4 text-banana/60" aria-hidden />
          <p className="text-[0.9375rem] leading-relaxed text-bone-soft">{item.quote}</p>
        </blockquote>
      ) : (
        <div className="flex-1" />
      )}

      <figcaption className="mt-5 flex items-center gap-3 border-t border-white/[0.07] pt-4">
        {item.photo && item.format !== 'video' ? (
          <SmartImage
            src={item.photo}
            alt=""
            className="h-9 w-9 shrink-0 overflow-hidden rounded-pill"
            imgClassName="h-full w-full object-cover"
            sizes="36px"
          />
        ) : (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill bg-banana/15 text-[0.75rem] font-semibold text-banana">
            {(item.name || 'A').slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          {item.name ? (
            <p className="truncate text-[0.8125rem] font-medium text-bone">{item.name}</p>
          ) : null}
          {[item.designation, item.company].filter(Boolean).length > 0 ? (
            <p className="truncate text-[0.75rem] text-bone-muted">
              {[item.designation, item.company].filter(Boolean).join(', ')}
            </p>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
