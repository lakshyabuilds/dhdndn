import { Check } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import type { Pricing, PricingTier } from '@/lib/types';

/**
 * Pricing.
 *
 * Visible numbers, no "contact us to find out" theatre. A buyer who cannot
 * budget for you has already left; showing the range filters for people who
 * can. No countdown, no struck-through anchor, no scarcity badge.
 */
export function PricingSection({
  content,
  tiers,
}: {
  content: Pricing;
  tiers: PricingTier[];
}) {
  if (tiers.length === 0) return null;

  return (
    <section id="pricing" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Pricing'}
          heading={content.heading || 'What it costs.'}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {tiers.map((tier, index) => (
            <article
              key={tier.slug || tier.name}
              data-reveal
              data-reveal-delay={index * 60}
              className={`relative flex flex-col overflow-hidden rounded-panel p-6 sm:p-7 ${
                tier.featured
                  ? 'border border-banana/30 bg-gradient-to-b from-banana/[0.07] to-transparent'
                  : 'card'
              }`}
            >
              {tier.featured ? (
                <span className="absolute right-5 top-5 rounded-pill bg-banana px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-wider2 text-ink">
                  Most chosen
                </span>
              ) : null}

              <h3 className="text-[0.9375rem] font-semibold text-bone">{tier.name}</h3>

              {tier.price ? (
                <p className="mt-4 display text-[clamp(2rem,5vw,2.75rem)] leading-none text-bone tabular">
                  {tier.price}
                </p>
              ) : null}
              {tier.priceNote ? (
                <p className="mt-2 text-[0.75rem] text-bone-muted">{tier.priceNote}</p>
              ) : null}

              {tier.description ? (
                <p className="mt-4 text-[0.8125rem] leading-relaxed text-bone-muted">
                  {tier.description}
                </p>
              ) : null}

              {tier.features.length > 0 ? (
                <ul className="mt-5 space-y-2.5 border-t border-white/[0.07] pt-5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[0.8125rem] text-bone-dim">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-banana" strokeWidth={2.5} aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
              ) : null}

              <a
                href={tier.ctaHref}
                className={`mt-6 w-full ${tier.featured ? 'btn bg-banana text-ink hover:bg-banana-light' : 'btn-ghost'}`}
              >
                {tier.ctaLabel}
              </a>
            </article>
          ))}
        </div>

        {content.note ? (
          <p className="mx-auto mt-6 max-w-2xl text-center text-[0.8125rem] leading-relaxed text-bone-muted">
            {content.note}
          </p>
        ) : null}
      </div>
    </section>
  );
}
