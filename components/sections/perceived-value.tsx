import { ArrowUpRight } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import type { PerceivedValue as PerceivedValueContent } from '@/lib/types';

/**
 * Perceived value.
 *
 * Sits between "how it is made" and "what clients say", which is the point at
 * which a buyer is asking "what do I actually get for this money?".
 *
 * Every row is CMS text. Nothing is auto-generated: if the studio has not
 * entered a proof, the row does not exist. This is deliberately the place to
 * state concrete, checkable things (turnaround, revision rounds, what ships in
 * the box) rather than vague superlatives.
 */
export function PerceivedValue({
  index,
  content,
}: {
  index: string;
  content: PerceivedValueContent;
}) {
  if (content.proofs.length === 0 && !content.heading) return null;

  return (
    <section id="value" className="section spotlight">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'What you are buying'}
          heading={content.heading || 'What you are buying'}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-[color:var(--rule)] bg-[color:var(--rule)] sm:grid-cols-2 lg:grid-cols-3">
          {content.proofs.map((proof, i) => (
            <div
              key={`${proof.label}-${i}`}
              className="group relative bg-ink-900 p-6 transition-colors duration-500 hover:bg-ink-850 sm:p-7"
              data-reveal
              data-reveal-delay={Math.min(i * 50, 250)}
            >
              <span className="absolute left-0 top-0 h-px w-0 bg-banana transition-all duration-500 ease-editorial group-hover:w-full" />

              <p className="text-[0.5625rem] uppercase tracking-wider3 text-bone-muted/70">
                {proof.label}
              </p>

              <p className="mt-3 display text-[clamp(1.75rem,4.4vw,2.5rem)] leading-[0.95] text-bone">
                {proof.value}
              </p>

              {proof.detail ? (
                <p className="mt-3 text-[0.8125rem] leading-relaxed text-bone-muted">{proof.detail}</p>
              ) : null}
            </div>
          ))}
        </div>

        {content.closingLine ? (
          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[color:var(--rule)] pt-6 sm:flex-row sm:items-center">
            <p className="max-w-2xl text-sm leading-relaxed text-bone-dim">{content.closingLine}</p>
            <a href="#inquiry" className="btn-ghost btn-sm shrink-0">
              Start a Project
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
