import { ArrowUpRight } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import type { Service, ServicesSection } from '@/lib/types';

/**
 * Production formats.
 *
 * Cards are generated from content/services. If the collection is empty the
 * whole section is removed — this is a real empty state, not a placeholder
 * grid of stock imagery.
 */
export function Services({
  index,
  content,
  services,
}: {
  index: string;
  content: ServicesSection;
  services: Service[];
}) {
  if (services.length === 0) return null;

  return (
    <section id="services" className="section">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Production Formats'}
          heading={content.heading || 'Formats'}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-[color:var(--rule)] bg-[color:var(--rule)] sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <article
              key={service.slug}
              className="group relative flex flex-col bg-ink-900 p-6 transition-colors duration-500 hover:bg-ink-850 sm:p-7"
              data-reveal
              data-reveal-delay={Math.min(index * 50, 250)}
            >
              {service.image ? (
                <div className="relative mb-6 aspect-[16/10] w-full overflow-hidden rounded-sm">
                  <SmartImage
                    src={service.image}
                    alt={service.imageAlt || service.title}
                    className="absolute inset-0 h-full w-full"
                    imgClassName="opacity-80 transition-all duration-[900ms] ease-editorial group-hover:scale-[1.04] group-hover:opacity-100"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-ink-900/70 to-transparent" />
                </div>
              ) : (
                <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--rule-strong)] text-bone-muted transition-colors group-hover:border-bone/40 group-hover:text-bone">
                  <span className="tabular text-xs text-banana">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
              )}

              <div className="flex items-start justify-between gap-3">
                <h3 className="display-sm max-w-[14ch] text-bone">{service.title}</h3>
                <span className="tabular mt-1 text-[0.625rem] font-semibold text-banana/70">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              {service.description ? (
                <p className="mt-3 text-sm leading-relaxed text-bone-muted">{service.description}</p>
              ) : null}

              {/* The business outcome, not the deliverable. This is the line
                  that lets a buyer see themselves in the card. */}
              {service.outcome ? (
                <p className="mt-4 border-l border-banana/50 pl-3 text-[0.8125rem] leading-relaxed text-bone-soft">
                  {service.outcome}
                </p>
              ) : null}

              {service.formats.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {service.formats.map((format) => (
                    <li
                      key={format}
                      className="rounded-full border border-[color:var(--rule)] px-2.5 py-1 text-[0.625rem] uppercase tracking-wider2 text-bone-dim"
                    >
                      {format}
                    </li>
                  ))}
                </ul>
              ) : null}

              {service.deliverables.length > 0 ? (
                <ul className="mt-5 space-y-1.5 border-t border-[color:var(--rule)] pt-4">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[0.8125rem] text-bone-muted">
                      <span className="mt-[0.45rem] h-px w-3 shrink-0 bg-banana/50" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}

              <a
                href="#inquiry"
                className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[0.6875rem] font-semibold uppercase tracking-wider2 text-bone-dim transition-colors hover:text-bone"
              >
                {content.itemCtaLabel || 'Discuss this format'}
                <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
