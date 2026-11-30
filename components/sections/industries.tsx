import { SectionHead } from '@/components/sections/section-head';
import { icon } from '@/components/ui/icons';
import type { Industry, SectionSetting } from '@/lib/types';

/**
 * Who we help.
 *
 * A two-column grid of circular icons with a divider between rows. Two columns
 * on a phone, as in the reference — the labels are short enough to survive it.
 */
export function Industries({
  section,
  industries,
}: {
  section?: SectionSetting;
  industries: Industry[];
}) {
  if (industries.length === 0) return null;

  return (
    <section id="industries" className="py-[var(--section-y)]">
      <SectionHead
        eyebrow={section?.eyebrow || 'Who we help'}
        heading={section?.heading || 'Brands that need to move fast.'}
        description={section?.description}
      />

      <div className="shell mt-10 grid grid-cols-2 gap-x-5 gap-y-7 sm:mt-14 lg:grid-cols-4 lg:gap-x-8">
        {industries.map((industry, index) => {
          const Icon = icon(industry.icon);
          return (
            <div
              key={industry.slug}
              data-reveal
              data-reveal-delay={index * 40}
              className={index >= 2 ? 'border-t border-white/[0.08] pt-6 lg:border-t-0 lg:pt-0' : ''}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.12] bg-base-card text-banana">
                <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
              </span>
              <h3 className="mt-3.5 text-[0.9375rem] font-bold leading-snug text-white">
                {industry.title}
              </h3>
              {industry.description ? (
                <p className="mt-1 text-[0.75rem] leading-relaxed text-text-muted">
                  {industry.description}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
