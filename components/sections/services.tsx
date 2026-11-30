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
}: {
  section?: SectionSetting;
  services: Service[];
  additional: AdditionalService[];
}) {
  if (services.length === 0 && additional.length === 0) return null;

  return (
    <section id="services" className="">
      <SectionHead
        eyebrow={section?.eyebrow || 'What we do'}
        heading={section?.heading || 'Three ways we help you sell.'}
        description={section?.description}
      />

      {services.length > 0 ? (
        <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 px-5 sm:px-0">
          {services.map((service, index) => {
            const Icon = icon(service.icon);
            return (
              <article
                key={service.slug}
                data-reveal
                data-reveal-delay={index * 50}
                className="card p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-banana/30 bg-banana/[0.08] text-banana">
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  </span>
                  <h3 className="text-[1.0625rem] font-bold text-white">{service.title}</h3>
                </div>

                {service.description ? (
                  <p className="mt-3 text-[0.8125rem] leading-relaxed text-text-muted">
                    {service.description}
                  </p>
                ) : null}

                {service.bullets.length > 0 ? (
                  <ul className="mt-4 space-y-2.5">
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
        <div className="mt-10">
          <p className="text-center text-[0.75rem] font-medium text-text-dim">Also available</p>
          <ul className="mx-auto mt-4 flex max-w-md flex-wrap justify-center gap-2 px-5 sm:max-w-xl">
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
