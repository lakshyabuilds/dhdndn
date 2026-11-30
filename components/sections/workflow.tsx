import { SectionHead } from '@/components/sections/section-head';
import { AmbientVideo } from '@/components/ui/video-player';
import type { SectionSetting, SiteSettings, WorkflowStep } from '@/lib/types';

/**
 * How we work.
 *
 * A process video with a sound toggle, then the five steps as a numbered list
 * with large banana numerals. Numbers are large and yellow because the sequence
 * is the reassurance — a buyer wants to know what happens next.
 */
export function Workflow({
  section,
  settings,
  steps,
}: {
  section?: SectionSetting;
  settings: SiteSettings;
  steps: WorkflowStep[];
}) {
  if (steps.length === 0) return null;

  return (
    <section id="workflow" className="">
      <SectionHead
        eyebrow={section?.eyebrow || 'How we work'}
        heading={section?.heading || 'From idea to final cut, in five steps.'}
        description={section?.description}
      />

      <div className="mx-auto mt-8 max-w-md px-5 sm:px-0">
        <AmbientVideo
          src={settings.workflowVideoUrl}
          poster={settings.workflowPoster}
          soundLabel={settings.workflowSoundLabel}
        />
      </div>

      <ol className="mx-auto mt-10 max-w-md px-5 sm:px-0">
        {steps.map((step, index) => (
          <li
            key={step.slug}
            data-reveal
            data-reveal-delay={index * 45}
            className="flex gap-4 border-t border-white/[0.08] py-5 first:border-0 first:pt-0"
          >
            <span className="display w-12 shrink-0 text-[1.75rem] leading-none text-banana">
              {step.number || String(index + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className="text-[0.9375rem] font-bold text-white">{step.title}</h3>
              {step.description ? (
                <p className="mt-1 text-[0.8125rem] leading-relaxed text-text-muted">
                  {step.description}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
