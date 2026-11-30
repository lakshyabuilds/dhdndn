import { ArrowRight } from 'lucide-react';

import type { ProblemSection } from '@/lib/types';

/**
 * The problem, and what it costs to leave unaddressed.
 *
 * This is the PAS beat the page was missing: name the leak, make the cost
 * concrete, then hand the reader to the section that fixes it.
 *
 * Tone rules (notes/10 - The Idea Engine, notes/06 - Inversion):
 *  - blame the constraint, never the person
 *  - state the loss as a fact, never a countdown or a threat
 *  - no exclamation marks, no "ARE YOU LOSING MONEY?"
 *
 * The layout is editorial: one enormous claim on the left, three specific
 * costs on the right. Nothing moves except the rule that draws under the
 * claim as it enters the viewport.
 */
export function ProblemSection({ index, content }: { index: string; content: ProblemSection }) {
  if (!content.heading && content.costs.length === 0) return null;

  return (
    <section id="problem" className="section">
      <div className="shell">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* ---- the claim */}
          <div className="lg:col-span-6" data-reveal>
            <div className="mb-5 flex items-center gap-3">
              <span className="tabular text-[0.625rem] font-semibold tracking-wider2 text-banana">
                {index}
              </span>
              <span className="accent-rule" />
              <span className="eyebrow">{content.eyebrow || 'The problem'}</span>
            </div>

            <h2 className="display-lg max-w-xl text-balance text-bone">
              {content.heading || 'The bottleneck was never the idea.'}
            </h2>

            {content.body ? (
              <p className="mt-6 max-w-prose text-[0.975rem] leading-[1.75] text-bone-dim sm:text-base">
                {content.body}
              </p>
            ) : null}

            {content.closingLine ? (
              <p className="mt-6 border-l-2 border-banana pl-5 text-[0.975rem] leading-[1.7] text-bone-soft">
                {content.closingLine}
              </p>
            ) : null}

            {content.ctaLabel ? (
              <a href={content.ctaHref || '#inquiry'} className="btn-ghost btn-sm mt-8">
                {content.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>

          {/* ---- the cost */}
          <div className="lg:col-span-6 lg:pt-2">
            {content.costs.length > 0 ? (
              <ol className="border-t border-[color:var(--rule)]">
                {content.costs.map((cost, i) => (
                  <li
                    key={`${cost.label}-${i}`}
                    className="group relative border-b border-[color:var(--rule)] py-6 sm:py-7"
                    data-reveal
                    data-reveal-delay={Math.min(i * 80, 320)}
                  >
                    <span className="absolute left-0 top-0 h-full w-px scale-y-0 bg-banana/70 transition-transform duration-700 ease-editorial group-hover:scale-y-100" />

                    <div className="flex items-baseline justify-between gap-6 pl-5 sm:pl-6">
                      <div className="min-w-0">
                        <p className="text-[0.5625rem] uppercase tracking-wider3 text-bone-muted/70">
                          {cost.label}
                        </p>
                        <p className="mt-2 max-w-md text-[0.9375rem] leading-relaxed text-bone-soft">
                          {cost.detail}
                        </p>
                      </div>
                      {cost.figure ? (
                        <p className="shrink-0 display text-[clamp(1.5rem,4vw,2.25rem)] leading-none tabular text-bone/90">
                          {cost.figure}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : null}

            {content.footnote ? (
              <p className="mt-5 text-[0.6875rem] leading-relaxed text-bone-muted/60">
                {content.footnote}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
