import { SectionHeading } from '@/components/sections/section-heading';
import { ProcessTimeline } from '@/components/sections/process-timeline';
import type { ProcessSection, ProcessStep } from '@/lib/types';

/**
 * Production process.
 *
 * A horizontal, scroll-snapped rail on phones and a stepped timeline on
 * desktop. Steps come from content/process and stay in step-number order.
 */
export function Process({
  index,
  content,
  steps,
}: {
  index: string;
  content: ProcessSection;
  steps: ProcessStep[];
}) {
  if (steps.length === 0) return null;

  return (
    <section id="process" className="section">
      <div className="shell">
        <SectionHeading
          align="center"
          index={index}
          eyebrow={content.eyebrow || 'Production Process'}
          heading={content.heading || 'Process'}
          description={content.description}
          action={
            content.ctaLabel && content.ctaHref ? (
              <a href={content.ctaHref} className="btn-ghost btn-sm">
                {content.ctaLabel}
              </a>
            ) : undefined
          }
        />
      </div>

      <ProcessTimeline steps={steps} />
    </section>
  );
}

