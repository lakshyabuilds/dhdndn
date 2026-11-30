import { SectionHeading } from '@/components/sections/section-heading';
import { SmartImage } from '@/components/ui/smart-image';
import type { Service } from '@/lib/types';

/**
 * Services.
 *
 * What you can buy, each with the frame it produces. An image per card is not
 * decoration — it is the only way a buyer can tell a product film from a UGC ad
 * without reading a paragraph.
 */
export function Services({
  content,
  services,
}: {
  content: { eyebrow: string; heading: string; description: string };
  services: Service[];
}) {
  if (services.length === 0) return null;

  return (
    <section id="services" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Formats'}
          heading={content.heading || 'What you can commission.'}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <article
              key={service.slug}
              data-reveal
              data-reveal-delay={Math.min(index * 45, 270)}
              className="card-lift group flex flex-col overflow-hidden"
            >
              {service.image ? (
                <div className="media-frame relative aspect-[16/10] w-full">
                  <SmartImage
                    src={service.image}
                    alt={service.title}
                    className="absolute inset-0 h-full w-full"
                    imgClassName="object-cover transition-transform duration-[1200ms] ease-editorial group-hover:scale-[1.04]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/70 to-transparent" />
                </div>
              ) : null}

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-[0.95rem] font-semibold text-bone">{service.title}</h3>
                {service.description ? (
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-bone-muted">
                    {service.description}
                  </p>
                ) : null}

                {service.includes.length > 0 ? (
                  <ul className="mt-4 space-y-1.5">
                    {service.includes.slice(0, 4).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[0.75rem] text-bone-dim">
                        <span className="accent-tick mt-[0.4rem]" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {service.turnaround ? (
                  <p className="mt-auto pt-4 text-[0.6875rem] text-bone-muted/70">{service.turnaround}</p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
