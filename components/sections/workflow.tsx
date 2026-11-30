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
  ratio = '16:9',
}: {
  section?: SectionSetting;
  settings: SiteSettings;
  steps: WorkflowStep[];
  ratio?: string;
}) {
  if (steps.length === 0) return null;

  return (
    <section id="workflow" className="py-[var(--section-y)]">
      <SectionHead
        eyebrow={section?.eyebrow || 'How we work'}
        heading={section?.heading || 'From idea to final cut, in five steps.'}
        description={section?.description}
      />

      {/* 45 / 55 split on desktop: the process film is the evidence, the steps
          are the explanation. On a phone the film sits on top at full width. */}
      <div className="shell mt-10 grid gap-8 sm:mt-14 lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] lg:items-center lg:gap-14">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <AmbientVideo
            src={settings.workflowVideoUrl}
            poster={settings.workflowPoster}
            soundLabel={settings.workflowSoundLabel}
            ratio={ratio}
          />
        </div>

        <ol>
          {steps.map((step, index) => (
            <li
              key={step.slug}
              data-reveal
              data-reveal-delay={index * 45}
              className="group flex gap-5 border-t border-white/[0.08] py-5 first:border-0 first:pt-0 lg:py-6"
            >
              <span className="display w-12 shrink-0 text-[1.75rem] leading-none text-banana lg:text-[2rem]">
                {step.number || String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="text-[0.9375rem] font-bold text-white lg:text-base">
                  {step.title}
                </h3>
                {step.description ? (
                  <p className="mt-1.5 max-w-prose text-[0.8125rem] leading-relaxed text-text-muted lg:text-[0.875rem]">
                    {step.description}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
