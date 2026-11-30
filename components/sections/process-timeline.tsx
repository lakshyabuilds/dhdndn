import { SectionHeading } from '@/components/sections/section-heading';
import { SmartImage } from '@/components/ui/smart-image';
import type { ProcessStep } from '@/lib/types';

/**
 * Process.
 *
 * Five steps, each with what it produces. The value here is not "we have a
 * process" — everyone says that — it is that every step names a deliverable the
 * buyer can hold you to.
 */
export function Process({
  content,
  steps,
}: {
  content: { eyebrow: string; heading: string; description: string };
  steps: ProcessStep[];
}) {
  if (steps.length === 0) return null;

  return (
    <section id="process" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Process'}
          heading={content.heading || 'A controlled pipeline, not a lucky prompt.'}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
          {steps.map((step, index) => (
            <article
              key={step.slug}
              data-reveal
              data-reveal-delay={Math.min(index * 60, 300)}
              className="card-lift flex flex-col overflow-hidden"
            >
              {step.image ? (
                <div className="media-frame relative aspect-[4/3] w-full lg:aspect-[16/10]">
                  <SmartImage
                    src={step.image}
                    alt={step.title}
                    className="absolute inset-0 h-full w-full"
                    imgClassName="object-cover"
                    sizes="(max-width: 1024px) 100vw, 20vw"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/60 to-transparent" />
                </div>
              ) : null}

              <div className="flex flex-1 flex-col p-5">
                <span className="text-[0.6875rem] font-medium text-banana">
                  Step {String(step.stepNumber).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-[0.9rem] font-semibold text-bone">{step.title}</h3>
                {step.description ? (
                  <p className="mt-2 text-[0.78rem] leading-relaxed text-bone-muted">
                    {step.description}
                  </p>
                ) : null}
                {step.detail ? (
                  <p className="mt-auto pt-4 text-[0.6875rem] leading-relaxed text-bone-muted/60">
                    {step.detail}
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
