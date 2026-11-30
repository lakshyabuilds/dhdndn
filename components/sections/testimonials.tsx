'use client';

import { useState } from 'react';
import { Play, Quote } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import { SmartImage } from '@/components/ui/smart-image';
import { VideoPlayer } from '@/components/video/video-player';
import type { Testimonial, Testimonials as TestimonialsContent } from '@/lib/types';

/**
 * Testimonials, in three formats.
 *
 * Text, screenshot and video are not the same evidence, so they are not
 * rendered the same way. A screenshot is a receipt; a video is a person; a
 * quote is the cheapest to fake and is laid out accordingly. All three share
 * one rail so the page does not grow a new block per format.
 */
export function TestimonialsSection({
  content,
  testimonials,
}: {
  content: TestimonialsContent;
  testimonials: Testimonial[];
}) {
  const [playing, setPlaying] = useState<Testimonial | null>(null);

  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Testimonials'}
          heading={content.heading || 'What clients said afterwards.'}
          description={content.description}
        />

        <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {testimonials.map((item, index) => (
            <article
              key={item.slug}
              data-reveal
              data-reveal-delay={Math.min(index * 50, 250)}
              className="card-lift flex min-w-[85%] snap-center flex-col overflow-hidden sm:min-w-0"
            >
              {/* Format: video ------------------------------------------- */}
              {item.format === 'video' && item.videoUrl ? (
                <button
                  type="button"
                  onClick={() => setPlaying(item)}
                  className="group relative aspect-[4/3] w-full overflow-hidden"
                  aria-label={`Play testimonial from ${item.name}`}
                >
                  <SmartImage
                    src={item.screenshot || item.avatar}
                    alt={item.name}
                    className="absolute inset-0 h-full w-full"
                    imgClassName="object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                    sizes="(max-width: 640px) 85vw, 33vw"
                  />
                  <span className="absolute inset-0 bg-ink-950/40" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-bone/95 text-ink">
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                  </span>
                </button>
              ) : null}

              {/* Format: screenshot -------------------------------------- */}
              {item.format === 'screenshot' && item.screenshot ? (
                <div className="relative aspect-[4/3] w-full bg-ink-800">
                  <SmartImage
                    src={item.screenshot}
                    alt={`Message from ${item.name}`}
                    className="absolute inset-0 h-full w-full"
                    imgClassName="object-contain"
                    sizes="(max-width: 640px) 85vw, 33vw"
                  />
                </div>
              ) : null}

              <div className="flex flex-1 flex-col p-5">
                {item.format === 'text' ? (
                  <>
                    <Quote className="h-4 w-4 text-banana/70" aria-hidden />
                    {item.quote ? (
                      <blockquote className="mt-3 text-[0.875rem] leading-relaxed text-bone-soft">
                        {item.quote}
                      </blockquote>
                    ) : null}
                  </>
                ) : item.quote ? (
                  <blockquote className="text-[0.8125rem] leading-relaxed text-bone-muted">
                    {item.quote}
                  </blockquote>
                ) : null}

                <div className="mt-auto flex items-center gap-3 pt-4">
                  {item.avatar ? (
                    <SmartImage
                      src={item.avatar}
                      alt=""
                      className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-ink-800"
                      imgClassName="object-cover"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <p className="truncate text-[0.78rem] font-medium text-bone">{item.name}</p>
                    <p className="truncate text-[0.6875rem] text-bone-muted">
                      {[item.role, item.company].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {playing ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/92 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={`Testimonial from ${playing.name}`}
          onClick={() => setPlaying(null)}
        >
          <div className="w-full max-w-3xl" onClick={(event) => event.stopPropagation()}>
            <VideoPlayer
              videoUrl={playing.videoUrl}
              thumbnail={playing.screenshot || playing.avatar}
              title={`${playing.name} — testimonial`}
              aspectRatio="16:9"
              caption={playing.name}
            />
            <button
              type="button"
              onClick={() => setPlaying(null)}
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
