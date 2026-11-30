'use client';

import { useState } from 'react';
import { Play, Quote, QuoteIcon } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import { parseYouTubeId, resolveThumbnail, youTubeEmbedUrl } from '@/lib/youtube';
import type { Testimonial, TestimonialsSection } from '@/lib/types';

/**
 * Testimonials — three formats, one frame.
 *
 *   text       styled quote
 *   screenshot an uploaded message, framed in a device shell
 *   video      a client on camera, click-to-load
 *
 * The shared frame is what keeps three different media types coherent. See
 * notes/14 - Testimonial Formats.md
 *
 * There are no seeded testimonials anywhere in this project: the collection
 * ships empty and the section removes itself until a real quote is published.
 */
export function Testimonials({
  index,
  content,
  testimonials,
}: {
  index: string;
  content: TestimonialsSection;
  testimonials: Testimonial[];
}) {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="section">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Client Words'}
          heading={content.heading || 'Testimonials'}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-px overflow-hidden border border-[color:var(--rule)] bg-[color:var(--rule)] md:grid-cols-2 xl:grid-cols-3">
          {testimonials.map((item, i) => (
            <TestimonialCard key={item.slug} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ item, index }: { item: Testimonial; index: number }) {
  const [playing, setPlaying] = useState(false);

  const videoId = item.format === 'video' ? parseYouTubeId(item.videoUrl) : null;
  const shot = item.format === 'screenshot' ? item.screenshot : '';

  const who = [item.name, item.designation || item.company].filter(Boolean).join(' · ');

  return (
    <figure
      className="group relative flex flex-col justify-between bg-ink-900 p-6 transition-colors duration-500 hover:bg-ink-850 sm:p-7"
      data-reveal
      data-reveal-delay={Math.min(index * 60, 300)}
    >
      <span className="absolute left-0 top-0 h-px w-0 bg-banana transition-all duration-700 ease-editorial group-hover:w-full" />

      {/* ---- screenshot format */}
      {shot ? (
        <div className="mb-5">
          <div className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-xl border border-[color:var(--rule-strong)] bg-ink-800 p-1.5 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9)]">
            <SmartImage
              src={shot}
              alt={item.screenshotCaption || `Message from ${item.name || 'a client'}`}
              className="block w-full overflow-hidden rounded-lg"
              imgClassName="w-full object-cover"
              sizes="(max-width: 768px) 80vw, 340px"
            />
          </div>
          {item.screenshotCaption ? (
            <figcaption className="mt-3 text-center text-[0.625rem] uppercase tracking-wider2 text-bone-muted/70">
              {item.screenshotCaption}
            </figcaption>
          ) : null}
        </div>
      ) : null}

      {/* ---- video format */}
      {item.format === 'video' && videoId ? (
        <div className="mb-5">
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="media-frame group/vid relative block w-full ratio-16-9 overflow-hidden"
            aria-label={`Play testimonial from ${item.name}`}
          >
            <SmartImage
              src={item.photo || resolveThumbnail({ videoUrl: item.videoUrl, quality: 'maxres' })}
              alt=""
              className="absolute inset-0 h-full w-full"
              imgClassName="object-cover opacity-90 transition-transform duration-[900ms] ease-editorial group-hover/vid:scale-105"
              sizes="(max-width: 768px) 90vw, 380px"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[color:var(--accent-rule)] bg-ink-950/60 text-banana backdrop-blur-sm transition-colors group-hover/vid:border-banana group-hover/vid:bg-banana group-hover/vid:text-ink">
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
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--rule-strong)] bg-ink-950/80 text-bone"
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

      {/* ---- text format (and the caption under every other format) */}
      {item.quote ? (
        <blockquote className="relative">
          <Quote className="mb-3 h-4 w-4 text-banana/60" aria-hidden />
          <p className="text-[0.9375rem] leading-[1.7] text-bone-soft">{item.quote}</p>
        </blockquote>
      ) : (
        <div className="mb-2 flex items-center gap-2 text-bone-muted/50">
          <QuoteIcon className="h-4 w-4" aria-hidden />
        </div>
      )}

      <figcaption className="mt-6 flex items-center gap-3 border-t border-[color:var(--rule)] pt-4">
        {item.photo && item.format !== 'video' ? (
          <SmartImage
            src={item.photo}
            alt=""
            className="h-9 w-9 shrink-0 overflow-hidden rounded-full"
            imgClassName="h-full w-full object-cover"
            sizes="36px"
          />
        ) : null}
        <div className="min-w-0">
          {who ? (
            <p className="truncate text-[0.8125rem] font-medium text-bone">{who}</p>
          ) : null}
          {item.project ? (
            <p className="truncate text-[0.625rem] uppercase tracking-wider2 text-bone-muted/70">
              {item.project}
            </p>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
