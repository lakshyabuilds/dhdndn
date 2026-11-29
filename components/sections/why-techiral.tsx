import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import { featureIcon } from '@/components/ui/icons';
import type { WhyTechiral as WhyContent } from '@/lib/types';

/**
 * Why Techiral.
 *
 * Six production advantages, each with an explicit claim. Everything is
 * editable — nothing here is a generated "trusted by 500 brands" badge.
 */
export function WhyTechiral({ index, content }: { index: string; content: WhyContent }) {
  if (content.points.length === 0 && !content.heading) return null;

  return (
    <section id="why-techiral" className="section">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Why Techiral'}
          heading={content.heading || 'Why Techiral'}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            {content.image ? (
              <div className="media-frame grain relative aspect-[4/5] w-full" data-reveal>
                <SmartImage
                  src={content.image}
                  alt={content.heading || 'Techiral production'}
                  className="absolute inset-0 h-full w-full"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink-950/60 to-transparent" />
              </div>
            ) : (
              /* No upload: a typographic panel instead of a stock photo. */
              <div
                className="relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-sm border border-[color:var(--rule)] bg-ink-850 p-7 sm:p-9"
                data-reveal
              >
                <div className="absolute inset-0 opacity-[0.35] [background-image:repeating-linear-gradient(0deg,transparent_0_47px,rgba(242,240,235,0.06)_47px_48px)]" />
                <span className="eyebrow relative">Studio note</span>
                <p className="relative display text-[clamp(1.9rem,4.4vw,2.9rem)] leading-[0.92] text-bone">
                  {content.claim || 'Direction is the product.'}
                </p>
                <span className="relative text-[0.625rem] uppercase tracking-wider3 text-bone-muted/70">
                  {content.eyebrow || 'Why Techiral'}
                </span>
              </div>
            )}

            {content.image && content.claim ? (
              <p className="mt-5 border-l border-banana/40 pl-4 text-sm leading-relaxed text-bone-dim">
                {content.claim}
              </p>
            ) : null}
          </div>

          <ul className="grid grid-cols-1 gap-px self-start overflow-hidden rounded-sm border border-[color:var(--rule)] bg-[color:var(--rule)] sm:grid-cols-2 lg:col-span-7">
            {content.points.map((point, index) => {
              const Icon = featureIcon(point.icon);
              return (
                <li
                  key={`${point.title}-${index}`}
                  className="group bg-ink-900 p-6 transition-colors duration-500 hover:bg-ink-850"
                  data-reveal
                  data-reveal-delay={Math.min(index * 45, 220)}
                >
                  <Icon
                    className="h-5 w-5 text-bone-muted transition-colors duration-500 group-hover:text-banana"
                    strokeWidth={1.5}
                  />
                  <h3 className="mt-4 text-[0.9375rem] font-semibold tracking-[-0.005em] text-bone">
                    {point.title}
                  </h3>
                  {point.description ? (
                    <p className="mt-2 text-[0.8125rem] leading-relaxed text-bone-muted">
                      {point.description}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
