import { Check } from 'lucide-react';

import { SectionHead } from '@/components/sections/section-head';
import type { PricingPlan, SectionSetting } from '@/lib/types';

/**
 * Pricing.
 *
 * Three stacked cards. The featured plan is the only one with a filled CTA and
 * a banana edge — one clear choice, not three equal buttons competing.
 *
 * Deliberately absent: countdowns, struck-through "was" prices and urgency
 * badges. The previous price field exists in the CMS for a genuine discount,
 * but nothing is invented to fill it.
 */
export function Pricing({
  section,
  plans,
}: {
  section?: SectionSetting;
  plans: PricingPlan[];
}) {
  if (plans.length === 0) return null;

  return (
    <section id="pricing" className="">
      <SectionHead
        eyebrow={section?.eyebrow || 'Pricing'}
        heading={section?.heading || 'Start with one video. Stay if you love it.'}
        description={section?.description}
        glow
        glowStrong
      />

      <div className="mx-auto mt-8 flex max-w-md flex-col gap-4 px-5 sm:px-0">
        {plans.map((plan, index) => (
          <article
            key={plan.slug}
            data-reveal
            data-reveal-delay={index * 50}
            className={`relative overflow-hidden rounded-panel border p-5 ${
              plan.featured
                ? 'border-banana/40 bg-gradient-to-b from-banana/[0.07] to-transparent'
                : 'border-white/[0.09] bg-base-card'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              {plan.tag ? (
                <span
                  className={`rounded-pill px-2.5 py-1 text-[0.625rem] font-semibold ${
                    plan.featured ? 'bg-banana text-banana-ink' : 'border border-white/[0.14] text-text-muted'
                  }`}
                >
                  {plan.tag}
                </span>
              ) : (
                <span />
              )}
              {plan.featured ? (
                <span className="text-[0.625rem] font-medium text-banana">Most chosen</span>
              ) : null}
            </div>

            <h3 className="mt-4 text-[1.0625rem] font-bold text-white">{plan.name}</h3>

            <div className="mt-2 flex flex-wrap items-baseline gap-2">
              {plan.price ? (
                <span className="display text-[2rem] leading-none text-white">{plan.price}</span>
              ) : null}
              {plan.previousPrice ? (
                <span className="text-[0.9375rem] text-text-dim line-through">
                  {plan.previousPrice}
                </span>
              ) : null}
              {plan.note ? (
                <span className="text-[0.8125rem] text-text-muted">{plan.note}</span>
              ) : null}
            </div>

            {plan.features.length > 0 ? (
              <ul className="mt-5 space-y-3">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 border-t border-white/[0.06] pt-3 text-[0.8125rem] leading-relaxed text-white/80 first:border-0 first:pt-0"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-banana" strokeWidth={3} aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
            ) : null}

            <a
              href={plan.ctaHref}
              className={`mt-5 w-full ${plan.featured ? 'btn-cta' : 'btn-banana-outline'}`}
            >
              {plan.ctaLabel}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
