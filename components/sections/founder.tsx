import { ArrowUpRight } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import type { Founder as FounderContent, SiteSettings } from '@/lib/types';

/**
 * Founder, to their reference.
 *
 * Their card: portrait fills the top of a single card, the name sits over the
 * bottom edge of the photo, then a pull-quote and a 2x2 grid of figures fill
 * the lower half. Everything is one object, not a two-column layout.
 *
 * A stat grid only renders when real figures exist — never invented numbers.
 */
export function Founder({
  content,
  settings,
}: {
  index: string;
  content: FounderContent;
  settings: SiteSettings;
}) {
  const name = content.name || settings.founderName;
  const photograph = settings.founderPhotograph;
  const biography = settings.founderBiography || settings.aboutDescription;

  if (!name && !biography) return null;

  const stats = content.stats.filter((stat) => stat.value.trim() !== '');

  return (
    <section id="founder" className="section">
      <div className="shell">
        <SectionHeading
          align="center"
          eyebrow={content.eyebrow || 'About us'}
          heading={content.heading || 'Meet the founder.'}
          description={content.description}
        />

        <div className="mx-auto max-w-xl">
          <article className="card overflow-hidden" data-reveal>
            {/* ------------------------------------------------ portrait */}
            <div className="relative aspect-[5/4] w-full overflow-hidden">
              {photograph ? (
                <SmartImage
                  src={photograph}
                  alt={name || 'Founder'}
                  className="absolute inset-0 h-full w-full"
                  imgClassName="object-cover object-top"
                  sizes="(max-width: 640px) 100vw, 576px"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-ink-750 via-ink-850 to-ink-950">
                  <span className="display text-[6rem] leading-none text-bone/10">
                    {initials(name)}
                  </span>
                </div>
              )}

              <span className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <div className="min-w-0">
                  <p className="text-[0.75rem] font-medium text-banana">{content.role}</p>
                  <p className="mt-0.5 display-sm text-bone">{name}</p>
                </div>

                {content.links.length > 0 ? (
                  <ul className="flex shrink-0 gap-1.5">
                    {content.links.map((link) => (
                      <li key={`${link.label}-${link.url}`}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={link.label}
                          className="flex h-8 w-8 items-center justify-center rounded-pill border border-white/15 bg-ink-950/60 text-bone-muted backdrop-blur-md transition-colors hover:border-white/35 hover:text-bone"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>

            {/* -------------------------------------------------- content */}
            <div className="p-5 sm:p-6">
              {content.signatureQuote ? (
                <blockquote className="text-[1.0625rem] leading-relaxed text-bone-soft">
                  {content.signatureQuote}
                </blockquote>
              ) : biography ? (
                <p className="text-[0.9375rem] leading-relaxed text-bone-muted">
                  {biography.split(/\n{2,}/)[0]}
                </p>
              ) : null}

              {stats.length > 0 ? (
                <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-white/[0.07] pt-5">
                  {stats.slice(0, 4).map((stat, i) => (
                    <div key={`${stat.label}-${i}`}>
                      <dd className="display text-[1.5rem] leading-none tabular text-bone">
                        {stat.value}
                      </dd>
                      <dt className="mt-1 text-[0.6875rem] text-bone-muted">{stat.label}</dt>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
