import { ArrowUpRight } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import type { Founder as FounderContent, SiteSettings } from '@/lib/types';

/**
 * Founder.
 *
 * Name, photograph and biography come from Website Settings; the section copy
 * comes from the homepage file. If no photograph has been uploaded the layout
 * degrades to a typographic panel rather than a broken image box.
 */
export function Founder({
  index,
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

  return (
    <section id="founder" className="section">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Founder'}
          heading={content.heading || 'Founder'}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            {photograph ? (
              <div className="media-frame grain relative aspect-[4/5] w-full" data-reveal>
                <SmartImage
                  src={photograph}
                  alt={name || 'Founder'}
                  className="absolute inset-0 h-full w-full"
                  imgClassName="object-cover"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink-950/55 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                  <div>
                    <p className="display-sm text-bone">{name}</p>
                    {content.role ? (
                      <p className="mt-0.5 text-[0.625rem] uppercase tracking-wider2 text-bone-muted">
                        {content.role}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-sm border border-[color:var(--rule)] bg-gradient-to-br from-ink-800 via-ink-850 to-ink-950 p-7 sm:p-9"
                data-reveal
              >
                <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_50%_38%,rgba(242,240,235,0.13),transparent_58%)]" />
                <div className="relative flex flex-1 items-center justify-center">
                  <span className="display text-[7rem] leading-none text-bone/10 sm:text-[9rem]">
                    {initials(name)}
                  </span>
                </div>
                <div className="relative">
                  <p className="display-sm text-bone">{name}</p>
                  {content.role ? (
                    <p className="mt-1 text-[0.625rem] uppercase tracking-wider2 text-bone-muted">
                      {content.role}
                    </p>
                  ) : null}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center lg:col-span-7" data-reveal>
            {content.signatureQuote ? (
              <blockquote className="mb-7 border-l-2 border-banana/60 pl-5">
                <p className="display-md leading-[0.98] text-bone">{content.signatureQuote}</p>
              </blockquote>
            ) : null}

            <h3 className="display text-[clamp(1.8rem,5vw,3rem)] leading-none text-bone">
              {name}
            </h3>
            {content.role ? (
              <p className="mt-2 text-[0.6875rem] uppercase tracking-wider2 text-bone-muted">
                {content.role}
              </p>
            ) : null}

            {biography ? (
              <div className="mt-6 space-y-4">
                {biography
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={index} className="body-copy max-w-xl">
                      {paragraph.trim()}
                    </p>
                  ))}
              </div>
            ) : null}

            {settings.aboutHeading ? (
              <div className="mt-8 border-t border-[color:var(--rule)] pt-6">
                <h4 className="display-sm max-w-lg text-bone/90">{settings.aboutHeading}</h4>
                {settings.aboutDescription ? (
                  <p className="body-copy mt-3 max-w-xl">{settings.aboutDescription}</p>
                ) : null}
              </div>
            ) : null}

            {content.links.length > 0 ? (
              <ul className="mt-7 flex flex-wrap gap-2">
                {content.links.map((link) => (
                  <li key={`${link.label}-${link.url}`}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--rule-strong)] px-3.5 py-2 text-[0.6875rem] uppercase tracking-wider2 text-bone-dim transition-colors hover:border-bone/50 hover:text-bone"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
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
