import { SectionHead } from '@/components/sections/section-head';
import type { SectionSetting, SiteSettings, Stat } from '@/lib/types';

/**
 * Results.
 *
 * A headline number, a two-column stat grid and a client quote. The first stat
 * card is banana-filled and the rest are dark — that contrast is the section's
 * whole argument, so it is preserved rather than flattened into a uniform grid.
 *
 * Everything renders only when the values exist. No placeholder numbers.
 */
export function Results({
  section,
  settings,
  stats,
}: {
  section?: SectionSetting;
  settings: SiteSettings;
  stats: Stat[];
}) {
  const hasHeadline = Boolean(settings.mainStatValue || stats.length > 0);
  const hasQuote = Boolean(settings.resultsQuote);
  /* With no numbers at all the section still earns its place by stating the
     claim — but it renders no figure and no empty stat cards. */
  const claimOnly = !hasHeadline && !hasQuote;

  return (
    <section id="results" className="">
      <SectionHead
        eyebrow={section?.eyebrow || settings.resultsEyebrow || 'Results'}
        heading={section?.heading || 'Not just AI videos. {highlight}'}
        highlight={settings.resultsHighlight || 'Real results.'}
        glow
        glowStrong
      />

      {claimOnly ? (
        <p className="mx-auto mt-6 max-w-sm px-6 text-center text-[0.8125rem] leading-relaxed text-text-dim">
          Case results are published once the client confirms them. Ask for the
          numbers behind a specific project.
        </p>
      ) : null}

      {settings.mainStatValue ? (
        <div className="mt-10 text-center">
          <p className="display text-[clamp(3rem,15vw,6rem)] leading-none text-banana">
            {settings.mainStatValue}
          </p>
          {settings.mainStatLabel ? (
            <p className="mt-2 text-[0.875rem] text-text-muted">{settings.mainStatLabel}</p>
          ) : null}
          {settings.resultsCaption ? (
            <p className="mx-auto mt-3 max-w-sm px-6 text-[0.75rem] leading-relaxed text-text-dim">
              {settings.resultsCaption}
            </p>
          ) : null}
        </div>
      ) : null}

      {stats.length > 0 ? (
        <div className="mx-auto mt-10 grid max-w-shell grid-cols-2 gap-2.5 px-5 sm:px-8">
          {stats.map((stat, index) => (
            <div
              key={`${stat.value}-${stat.label}`}
              data-reveal
              data-reveal-delay={index * 50}
              className={
                stat.accent
                  ? 'rounded-card bg-banana p-4 text-banana-ink'
                  : 'rounded-card border border-white/[0.09] bg-base-card p-4'
              }
            >
              <p className="display text-[clamp(1.6rem,7vw,2.4rem)] leading-none">
                {stat.value}
              </p>
              <p
                className={`mt-2 text-[0.6875rem] leading-snug ${
                  stat.accent ? 'text-banana-ink/70' : 'text-text-muted'
                }`}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {hasQuote ? (
        <figure className="mx-auto mt-10 max-w-md px-6 text-center">
          <blockquote className="text-[0.95rem] leading-relaxed text-white">
            “{settings.resultsQuote}”
          </blockquote>
          {settings.resultsAttribution ? (
            <figcaption className="mt-2 text-[0.75rem] text-text-muted">
              {settings.resultsAttribution}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
    </section>
  );
}
