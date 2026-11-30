import { SectionHead } from '@/components/sections/section-head';
import type { SectionSetting, SiteSettings, Stat } from '@/lib/types';

/**
 * Results.
 *
 * Layout is deliberately asymmetric: one dominant proof, then supporting
 * cards. That is the hierarchy the brief asks for and it is also the honest
 * one — a single big verified number says more than four equal tiles.
 *
 * When nothing is verified yet, the section still states the claim and says
 * plainly that figures are published after client confirmation. It never
 * renders a zero, a dash or a placeholder metric dressed up as proof.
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
  const headlineValue = settings.mainStatValue.trim();
  const hasHeadline = Boolean(headlineValue);
  const hasQuote = Boolean(settings.resultsQuote.trim());
  const claimOnly = !hasHeadline && stats.length === 0 && !hasQuote;

  /* With a headline number the supporting cards sit in a narrower column
     beside it; without one they become the section's content. */
  const split = hasHeadline && stats.length > 0;

  return (
    <section id="results" className="py-[var(--section-y)]">
      <SectionHead
        eyebrow={section?.eyebrow || settings.resultsEyebrow || 'Results'}
        heading={section?.heading || 'Not just AI videos. {highlight}'}
        highlight={settings.resultsHighlight || 'Real results.'}
        glow
        glowStrong
      />

      {claimOnly ? (
        <div className="shell mt-10">
          <div className="panel mx-auto max-w-2xl px-6 py-8 text-center sm:px-10">
            <p className="text-[0.95rem] leading-relaxed text-text-muted">
              Case results are published once the client confirms them. Ask for the
              numbers behind a specific project.
            </p>
            <a href="#contact" className="btn-banana-outline mt-6">
              Ask about a project
            </a>
          </div>
        </div>
      ) : null}

      {!claimOnly ? (
        <div className="shell mt-10 sm:mt-14">
          <div
            className={
              split
                ? 'grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-stretch'
                : 'mx-auto grid max-w-4xl gap-4 sm:grid-cols-2'
            }
          >
            {/* -------------------------------------------------- dominant proof */}
            {hasHeadline ? (
              <div
                data-reveal
                className="relative flex flex-col justify-between overflow-hidden rounded-panel bg-banana p-7 text-banana-ink sm:p-10"
              >
                <div
                  className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/25 blur-3xl"
                  aria-hidden
                />
                <p className="relative display text-[clamp(3.25rem,14vw,6.5rem)] leading-[0.9] tracking-tight">
                  {headlineValue}
                </p>
                <div className="relative mt-6">
                  {settings.mainStatLabel ? (
                    <p className="text-[0.9375rem] font-semibold leading-snug">
                      {settings.mainStatLabel}
                    </p>
                  ) : null}
                  {settings.resultsCaption ? (
                    <p className="mt-2 text-[0.8125rem] leading-relaxed text-banana-ink/70">
                      {settings.resultsCaption}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* ------------------------------------------------- supporting cards */}
            {stats.length > 0 ? (
              <div className={split ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-1' : 'contents'}>
                {stats.map((stat, index) => (
                  <div
                    key={`${stat.value}-${stat.label}-${index}`}
                    data-reveal
                    data-reveal-delay={index * 50}
                    className="flex flex-col justify-between rounded-card border border-white/[0.09] bg-base-card p-6"
                  >
                    <p className="display text-[clamp(1.9rem,8vw,2.6rem)] leading-none text-white">
                      {stat.value}
                    </p>
                    <p className="mt-3 text-[0.8125rem] leading-snug text-text-muted">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {/* --------------------------------------------------------------- quote */}
            {hasQuote ? (
              <figure className="rounded-card border border-white/[0.09] bg-base-raised p-6 sm:p-8 lg:col-span-2">
                <blockquote className="text-[1.0625rem] leading-relaxed text-white sm:text-lg">
                  “{settings.resultsQuote}”
                </blockquote>
                {settings.resultsAttribution ? (
                  <figcaption className="mt-3 text-[0.8125rem] text-text-muted">
                    — {settings.resultsAttribution}
                  </figcaption>
                ) : null}
              </figure>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
