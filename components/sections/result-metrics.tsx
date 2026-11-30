import { SectionHeading } from '@/components/sections/section-heading';
import type { Results } from '@/lib/types';

/**
 * Results.
 *
 * Renders only when there are real numbers. An empty results block is worse
 * than none: it advertises that there is nothing to show. The section removes
 * itself rather than inventing a figure.
 */
export function ResultMetrics({ content }: { content: Results }) {
  const hasMetrics = content.metrics.length > 0;
  const hasHeadline = Boolean(content.headlineMetric?.value);

  /* No real numbers, no section. This is the guard that keeps the page honest. */
  if (!hasMetrics && !hasHeadline) return null;

  return (
    <section id="results" className="section spotlight">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Results'}
          heading={content.heading || 'What the work did next.'}
          description={content.description}
        />

        {hasHeadline ? (
          <div
            className="mx-auto mb-4 max-w-3xl rounded-panel border border-white/[0.08] bg-ink-850/60 px-6 py-10 text-center sm:px-10"
            data-reveal
          >
            <p className="display text-[clamp(2.6rem,9vw,5rem)] leading-none text-banana tabular">
              {content.headlineMetric!.value}
            </p>
            <p className="mt-3 text-sm text-bone-dim">{content.headlineMetric!.label}</p>
          </div>
        ) : null}

        {hasMetrics ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {content.metrics.map((metric, index) => (
              <div
                key={`${metric.value}-${metric.label}`}
                data-reveal
                data-reveal-delay={index * 60}
                className="card-lift p-5 sm:p-6"
              >
                <p
                  className={`display text-[clamp(1.75rem,4.6vw,2.6rem)] leading-none tabular ${
                    metric.tone === 'accent' ? 'text-banana' : 'text-bone'
                  }`}
                >
                  {metric.value}
                </p>
                <p className="mt-2 text-[0.75rem] leading-relaxed text-bone-muted">{metric.label}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
