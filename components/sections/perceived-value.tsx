import { SectionHeading } from '@/components/sections/section-heading';
import type { PerceivedValue } from '@/lib/types';

/**
 * What you are buying.
 *
 * Raises perceived value by naming the invisible work: the treatment, the
 * locked shot plan, the fidelity check. Buyers pay for direction; this is where
 * it becomes visible.
 */
export function PerceivedValueSection({ content }: { content: PerceivedValue }) {
  if (content.items.length === 0) return null;

  return (
    <section id="value" className="section spotlight">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow}
          heading={content.heading}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {content.items.map((item, index) => (
            <div
              key={item.title}
              data-reveal
              data-reveal-delay={index * 45}
              className="card-lift group relative p-6 sm:p-7"
            >
              <span className="absolute left-0 top-0 h-px w-0 bg-banana transition-all duration-500 ease-editorial group-hover:w-full" />
              {item.label ? (
                <p className="text-[0.6875rem] text-bone-muted/70">{item.label}</p>
              ) : null}
              <p className="mt-3 display text-[clamp(1.5rem,3.6vw,2.1rem)] leading-[0.98] text-bone">
                {item.title}
              </p>
              {item.description ? (
                <p className="mt-3 text-[0.8125rem] leading-relaxed text-bone-muted">
                  {item.description}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
