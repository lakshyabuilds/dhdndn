import { SectionHeading } from '@/components/sections/section-heading';
import { featureIcon } from '@/components/ui/icons';
import type { WhyTechiral } from '@/lib/types';

/**
 * Why this studio.
 *
 * The claim, and the reason to believe it. Deliberately not a logo wall — tool
 * logos prove you can rent software, not that you can direct.
 */
export function WhyTechiralSection({ content }: { content: WhyTechiral }) {
  if (content.items.length === 0 && !content.heading) return null;

  return (
    <section id="why-techiral" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Why Techiral'}
          heading={content.heading}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          {content.studioNote ? (
            <div className="card relative flex aspect-[4/5] flex-col justify-between overflow-hidden p-7 lg:col-span-5 lg:aspect-auto">
              <div className="absolute inset-0 opacity-[0.3] [background-image:repeating-linear-gradient(0deg,transparent_0_47px,rgba(242,240,235,0.06)_47px_48px)]" />
              <span className="eyebrow relative">Studio note</span>
              <p className="relative display text-[clamp(1.75rem,4vw,2.6rem)] leading-[0.95] text-bone">
                {content.studioNote}
              </p>
              <span className="relative text-[0.6875rem] text-bone-muted/70">Techiral</span>
            </div>
          ) : null}

          <ul className="grid grid-cols-1 gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            {content.items.map((item, index) => {
              const Icon = featureIcon(item.icon);
              return (
              <li
                key={item.title}
                data-reveal
                data-reveal-delay={index * 45}
                className="group bg-ink-900 p-6 transition-colors duration-500 hover:bg-ink-850"
              >
                <Icon
                  className="h-5 w-5 text-bone-muted transition-colors duration-500 group-hover:text-banana"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <h3 className="mt-4 text-[0.9375rem] font-semibold text-bone">{item.title}</h3>
                {item.description ? (
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-bone-muted">
                    {item.description}
                  </p>
                ) : null}
              </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
