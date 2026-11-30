import { SectionHeading } from '@/components/sections/section-heading';
import type { Audience as AudienceContent } from '@/lib/types';

/**
 * Audience.
 *
 * Segment-matched: each row names a buyer and the specific thing they need.
 * Generic "we work with brands" copy is what makes a studio forgettable.
 */
export function Audience({ content }: { content: AudienceContent }) {
  if (content.items.length === 0) return null;

  return (
    <section id="audience" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Who this is for'}
          heading={content.heading}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {content.items.map((item, index) => (
            <div
              key={item.title}
              data-reveal
              data-reveal-delay={index * 55}
              className="card-lift flex flex-col p-6"
            >
              <h3 className="text-[0.95rem] font-semibold text-bone">{item.title}</h3>
              {item.description ? (
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-bone-muted">
                  {item.description}
                </p>
              ) : null}
              {item.outcome ? (
                <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-pill border border-banana/25 bg-banana/[0.07] px-3 py-1.5 text-[0.6875rem] font-medium text-banana">
                  {item.outcome}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
