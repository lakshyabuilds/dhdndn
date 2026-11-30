import { ArrowUpRight } from 'lucide-react';

import type { Project, SectionMeta } from '@/lib/types';

/**
 * Results — the block that turns craft into the buyer's language.
 *
 * Structure borrowed from the strongest version of this idea I have seen:
 * one enormous headline number does the emotional work, four supporting
 * figures explain it, and a named client quote signs it off. A grid of equal
 * numbers has no focal point; a hero number has one.
 *
 * Everything here is client-reported. If no published project carries a real
 * figure the whole section disappears — an invented metric would retroactively
 * discredit every other claim on the page.
 */
export function ResultMetrics({
  index,
  content,
  projects,
}: {
  index: string;
  content: SectionMeta;
  projects: Project[];
}) {
  const withResults = projects
    .filter((project) => project.campaignResults.some((metric) => metric.value.trim() !== ''))
    .map((project) => ({
      project,
      metrics: project.campaignResults.filter((metric) => metric.value.trim() !== ''),
    }))
    .filter((entry) => entry.metrics.length > 0);

  if (withResults.length === 0) return null;

  /* The hero number: the single most impressive figure across all projects.
     Chosen by the first project's first metric, so the editor controls it
     simply by ordering their results. */
  const lead = withResults[0];
  const heroMetric = lead.metrics[0];
  const supporting = withResults.flatMap((entry) =>
    entry.metrics.map((metric) => ({ ...metric, project: entry.project }))
  );

  return (
    <section id="results" className="section spotlight">
      <div className="shell">
        {/* ------------------------------------------------ hero number block */}
        <div className="mx-auto max-w-4xl text-center" data-reveal>
          <p className="eyebrow-accent">{content.eyebrow || 'Results'}</p>

          <h2 className="mt-4 display-lg text-balance text-bone">
            {content.heading || 'Not just videos.'}
          </h2>

          {/* The one figure that carries the section. */}
          <p className="mt-2 inline-block rounded-pill bg-banana px-5 py-1.5 display-lg text-ink">
            {content.subheading || 'Real numbers.'}
          </p>

          <div className="mt-10 sm:mt-12">
            <p className="display text-[clamp(3.25rem,15vw,8.5rem)] leading-[0.85] tabular text-banana">
              {heroMetric.value}
            </p>
            <p className="mt-3 text-[0.8125rem] font-medium uppercase tracking-wider2 text-bone">
              {heroMetric.metric}
            </p>
            {heroMetric.tone ? (
              <p className="mx-auto mt-2 max-w-md text-[0.75rem] text-bone-muted">
                {heroMetric.tone}
              </p>
            ) : null}
          </div>

          {/* Attribution: who this happened to. */}
          <p className="mt-5 text-[0.6875rem] uppercase tracking-wider2 text-bone-muted/70">
            {[lead.project.client, lead.project.projectType || lead.project.category, lead.project.year]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>

        {/* ------------------------------------------- supporting figure grid */}
        <div className="mt-10 grid grid-cols-2 gap-2.5 sm:mt-12 sm:gap-3 lg:grid-cols-4">
          {supporting
            .slice(1, 5)
            .map((metric, i) => (
              <div
                key={`${metric.metric}-${i}`}
                className="card p-4 sm:p-5"
                data-reveal
                data-reveal-delay={Math.min(i * 60, 240)}
              >
                <p className="display text-[clamp(1.5rem,5vw,2.25rem)] leading-none tabular text-bone">
                  {metric.value}
                </p>
                <p className="mt-2 text-[0.625rem] uppercase tracking-wider2 text-bone-muted">
                  {metric.metric}
                </p>
                {metric.tone ? (
                  <p className="mt-1.5 line-clamp-2 text-[0.6875rem] leading-relaxed text-bone-muted/60">
                    {metric.tone}
                  </p>
                ) : null}
              </div>
            ))}
        </div>

        {/* --------------------------------------------------- case study card */}
        <article className="card mt-3 overflow-hidden p-5 sm:p-7" data-reveal>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-white/10 px-2.5 py-1 text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">
              <span className="h-1 w-1 rounded-full bg-banana" />
              Case study
            </span>
            <span className="pill-quiet">{lead.project.category}</span>
          </div>

          <h3 className="mt-3 display-md max-w-2xl text-balance text-bone">
            {lead.project.title}
          </h3>

          {lead.project.description ? (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-bone-dim">
              {lead.project.description}
            </p>
          ) : null}

          <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
            {([
              ['Brief', lead.project.brief],
              ['Challenge', lead.project.challenge],
              ['What we made', lead.project.made],
              [
                'Result',
                lead.project.result ||
                  lead.metrics.map((metric) => `${metric.value} ${metric.metric}`).join(' · '),
              ],
            ] as const)
              .filter(([, value]) => value && value.trim() !== '')
              .map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[0.5625rem] uppercase tracking-wider3 text-banana/80">{label}</dt>
                  <dd className="mt-1 text-[0.8125rem] leading-relaxed text-bone-soft">{value}</dd>
                </div>
              ))}
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
            <p className="text-[0.625rem] uppercase tracking-wider2 text-bone-muted/60">
              Client-reported · no figures are modelled or estimated
            </p>
            <a href="#inquiry" className="btn btn-sm bg-banana text-ink hover:bg-banana-light">
              Ask about a campaign like this
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
