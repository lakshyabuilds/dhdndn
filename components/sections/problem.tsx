import { SectionHeading } from '@/components/sections/section-heading';
import type { Problem as ProblemContent } from '@/lib/types';

/**
 * Problem.
 *
 * The cost of the status quo, named concretely. Loss framing beats gain framing
 * for a buyer who is already budgeting for something; the point is not to
 * frighten them, it is to make the current arrangement visible.
 */
export function Problem({ content }: { content: ProblemContent }) {
  if (!content.heading && content.costs.length === 0) return null;

  return (
    <section id="problem" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'The problem'}
          heading={content.heading}
          description={content.description}
        />

        {content.costs.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {content.costs.map((cost, index) => (
              <div
                key={cost.title}
                data-reveal
                data-reveal-delay={index * 55}
                className="card-lift flex flex-col p-6"
              >
                <span className="display text-[1.5rem] leading-none text-banana/80 tabular">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-4 text-[0.95rem] font-semibold text-bone">{cost.title}</h3>
                {cost.description ? (
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-bone-muted">
                    {cost.description}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
