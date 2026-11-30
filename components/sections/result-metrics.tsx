import { ArrowUpRight, TrendingUp } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import type { SectionMeta, Project } from '@/lib/types';

/**
 * Result metrics — the block that turns craft into the buyer's language.
 *
 * A brand does not buy a video. It buys ROAS, reach, hook rate, cost per
 * acquisition, repeat purchase. This section is the only place on the page
 * that speaks in those units, and it only ever shows numbers a real client
 * reported.
 *
 * If no published project has results, the section does not render at all.
 * That is deliberate: an invented metric would retroactively discredit every
 * other claim on the page. See notes/15 - Result Metrics.md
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
  // Only projects that are published AND carry at least one real result.
  const withResults = projects
    .filter((project) => project.campaignResults.length > 0)
    .map((project) => ({
      project,
      metrics: project.campaignResults.filter((metric) => metric.value.trim() !== ''),
    }))
    .filter((entry) => entry.metrics.length > 0);

  if (withResults.length === 0) return null;

  return (
    <section id="results" className="section spotlight">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Results'}
          heading={content.heading || 'What the work did.'}
          description={
            content.description ||
            'Reported by the brands who ran it. Every figure below comes from a live campaign, not a test reel.'
          }
        />

        <div className="grid grid-cols-1 gap-px overflow-hidden border border-[color:var(--rule)] bg-[color:var(--rule)] md:grid-cols-2">
          {withResults.slice(0, 4).map(({ project, metrics }, i) => (
            <article
              key={project.slug}
              className="group relative bg-ink-900 p-6 transition-colors duration-500 hover:bg-ink-850 sm:p-8"
              data-reveal
              data-reveal-delay={Math.min(i * 60, 240)}
            >
              {/* The one accent stroke: a rule that draws itself on hover. */}
              <span className="absolute left-0 top-0 h-px w-0 bg-banana transition-all duration-700 ease-editorial group-hover:w-full" />

              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[0.5625rem] uppercase tracking-wider3 text-bone-muted/70">
                    {project.client || project.category}
                    {project.year ? ` · ${project.year}` : ''}
                  </p>
                  <h3 className="mt-2 display-sm text-bone">{project.title}</h3>
                </div>
                <TrendingUp className="mt-1 h-4 w-4 shrink-0 text-banana/70" aria-hidden />
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
                {metrics.slice(0, 4).map((metric, mi) => (
                  <div key={`${metric.metric}-${mi}`}>
                    <dd className="display text-[clamp(1.6rem,4.4vw,2.4rem)] leading-none tabular text-bone">
                      {metric.value}
                    </dd>
                    <dt className="mt-1.5 text-[0.625rem] uppercase tracking-wider2 text-bone-muted">
                      {metric.metric}
                    </dt>
                    {metric.tone ? (
                      <p className="mt-1 text-[0.6875rem] leading-relaxed text-bone-muted/60">
                        {metric.tone}
                      </p>
                    ) : null}
                  </div>
                ))}
              </dl>

              {project.description ? (
                <p className="mt-6 max-w-prose text-[0.8125rem] leading-relaxed text-bone-dim">
                  {project.description}
                </p>
              ) : null}
            </article>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-[0.625rem] uppercase tracking-wider2 text-bone-muted/60">
            Client-reported · no figures are modelled or estimated
          </p>
          <a href="#inquiry" className="btn-ghost btn-sm">
            Ask about a campaign like this
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
