import { SectionHeading } from '@/components/sections/section-heading';
import { SmartImage } from '@/components/ui/smart-image';
import type { Founder, SiteSettings } from '@/lib/types';

/**
 * Founder.
 *
 * A real face and a real name. For a production service this is the single
 * strongest trust signal on the page — buyers are deciding whether to trust a
 * person with their brand, not a logo.
 */
export function FounderSection({
  content,
  settings,
}: {
  content: Founder;
  settings: SiteSettings;
}) {
  const name = settings.founderName;
  const photo = settings.founderPhotograph;
  if (!name && !content.heading) return null;

  return (
    <section id="founder" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'The studio'}
          heading={content.heading || name}
          description={content.description}
        />

        <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-12">
          <div className="card relative aspect-[4/5] overflow-hidden lg:col-span-5">
            {photo ? (
              <SmartImage
                src={photo}
                alt={name || 'Founder'}
                className="absolute inset-0 h-full w-full"
                imgClassName="object-cover object-top"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-ink-800">
                <span className="display text-[4rem] text-bone/15">
                  {(name || 'T').slice(0, 1)}
                </span>
              </div>
            )}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-[0.9375rem] font-semibold text-bone">{name}</p>
              {settings.founderRole ? (
                <p className="text-[0.75rem] text-bone-muted">{settings.founderRole}</p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:col-span-7">
            {content.quote ? (
              <div className="card flex-1 p-7 sm:p-9" data-reveal>
                <p className="display text-[clamp(1.35rem,2.9vw,2rem)] leading-[1.12] text-bone">
                  “{content.quote}”
                </p>
              </div>
            ) : null}

            {content.stats.length > 0 ? (
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {content.stats.map((stat) => (
                  <div key={stat.label} className="card p-5">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd>
                      <span className="display block text-[clamp(1.4rem,3.4vw,2rem)] leading-none text-banana tabular">
                        {stat.value}
                      </span>
                      <span className="mt-2 block text-[0.6875rem] leading-relaxed text-bone-muted">
                        {stat.label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
