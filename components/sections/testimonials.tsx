import { Quote } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import type { Testimonial, TestimonialsSection } from '@/lib/types';

/**
 * Testimonials.
 *
 * There are no seeded testimonials anywhere in this project: the collection
 * ships empty and the section removes itself until a real, approved quote is
 * published in Pages CMS.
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

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-[color:var(--rule)] bg-[color:var(--rule)] md:grid-cols-2 xl:grid-cols-3">
          {testimonials.map((item, index) => (
            <figure
              key={item.slug}
              className="group relative flex flex-col justify-between bg-ink-900 p-6 transition-colors duration-500 hover:bg-ink-850 sm:p-7"
              data-reveal
              data-reveal-delay={Math.min(index * 60, 240)}
            >
              <Quote className="h-5 w-5 text-bone/20" strokeWidth={1.5} />

              <blockquote className="mt-5 flex-1 text-[0.9375rem] leading-relaxed text-bone-soft/90">
                “{item.quote}”
              </blockquote>

              <figcaption className="mt-6 flex items-center gap-3 border-t border-[color:var(--rule)] pt-4">
                {item.photo ? (
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                    <SmartImage
                      src={item.photo}
                      alt={item.name}
                      className="h-full w-full"
                      sizes="40px"
                    />
                  </span>
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[color:var(--rule-strong)] text-[0.6875rem] font-medium text-bone-muted">
                    {item.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase() ?? '')
                      .join('')}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-bone">{item.name}</p>
                  <p className="truncate text-[0.6875rem] uppercase tracking-wider2 text-bone-muted">
                    {[item.designation, item.company].filter(Boolean).join(' · ')}
                  </p>
                  {item.project ? (
                    <p className="mt-0.5 truncate text-[0.625rem] text-bone-muted/60">
                      {item.project}
                    </p>
                  ) : null}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
