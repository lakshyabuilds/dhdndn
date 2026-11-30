import { SectionHead } from '@/components/sections/section-head';
import { icon } from '@/components/ui/icons';
import type { AdditionalService, SectionSetting, Service } from '@/lib/types';

/**
 * Services.
 *
 * Three cards with banana bullet dots, then a row of outlined pills for the
 * adjacent capabilities. The pills are their own collection because they are
 * edited far more often than the three main cards.
 */
export function Services({
  section,
  services,
  additional,
  columns = '3',
}: {
  section?: SectionSetting;
  services: Service[];
  additional: AdditionalService[];
  columns?: '3' | '2';
}) {
  if (services.length === 0 && additional.length === 0) return null;

  return (
    <section id="services" className="py-[var(--section-y)]">
      <SectionHead
        eyebrow={section?.eyebrow || 'What we do'}
        heading={section?.heading || 'Three ways we help you sell.'}
        description={section?.description}
      />

      {services.length > 0 ? (
        <div
          className={`shell mt-10 grid gap-3 sm:mt-14 sm:grid-cols-2 lg:gap-5 ${
            columns === '2' ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
          }`}
        >
          {services.map((service, index) => {
            const Icon = icon(service.icon);
            return (
              <article
                key={service.slug}
                data-reveal
                data-reveal-delay={index * 50}
                className="card flex flex-col p-6 lg:p-7"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-banana/30 bg-banana/[0.08] text-banana">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="mt-5 text-[1.0625rem] font-bold text-white lg:text-lg">
                  {service.title}
                </h3>

                {service.description ? (
                  <p className="mt-2.5 text-[0.875rem] leading-relaxed text-text-muted">
                    {service.description}
                  </p>
                ) : null}

                {service.bullets.length > 0 ? (
                  <ul className="mt-5 space-y-2.5 border-t border-white/[0.07] pt-5">
                    {service.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-banana" aria-hidden />
                        <span className="text-[0.8125rem] leading-relaxed text-white/80">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}

      {additional.length > 0 ? (
        <div className="shell mt-12">
          <p className="text-center text-[0.75rem] font-medium text-text-dim">Also available</p>
          <ul className="mx-auto mt-4 flex max-w-2xl flex-wrap justify-center gap-2">
            {additional.map((item) => (
              <li
                key={item.slug}
                className="rounded-pill border border-white/[0.13] px-3.5 py-2 text-[0.75rem] text-text-muted"
              >
                {item.label}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
