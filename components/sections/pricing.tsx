import { ArrowUpRight, Check } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import { formatPrice, normaliseCurrency } from '@/lib/pricing';
import type { PricingPackage, PricingSection } from '@/lib/types';

/**
 * Pricing.
 *
 * Rules enforced here:
 *  - Every number comes from content/pricing/*.json. Nothing is hardcoded.
 *  - An empty amount, a zero amount or `requestQuote: true` renders
 *    "Request a Quote" — never an invented figure.
 *  - No packages at all collapses the section into a single inquiry CTA.
 */
export function Pricing({
  index,
  content,
  packages,
}: {
  index: string;
  content: PricingSection;
  packages: PricingPackage[];
}) {
  const hasPackages = packages.length > 0;

  return (
    <section id="pricing" className="section">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Pricing'}
          heading={content.heading || 'Pricing'}
          description={content.description}
        />

        {content.note ? (
          <p className="mb-8 max-w-2xl border-l border-bone/20 pl-4 text-sm leading-relaxed text-bone-dim">
            {content.note}
          </p>
        ) : null}

        {!hasPackages ? (
          /* Empty collection: one honest CTA, no placeholder tiers. */
          <div
            data-reveal
            className="panel flex flex-col items-start justify-between gap-8 p-8 sm:flex-row sm:items-center sm:p-12"
          >
            <div className="max-w-lg">
              <p className="display-md text-bone">Pricing is scoped per campaign.</p>
              <p className="mt-3 text-sm leading-relaxed text-bone-muted">
                Send the brief — format, number of masters and delivery window — and a fixed quote
                comes back with the production plan.
              </p>
            </div>
            <a
              href={content.emptyCta.href || '#inquiry'}
              className="btn-primary shrink-0"
            >
              {content.emptyCta.label || 'Request a Quote'}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${
              packages.length >= 3 ? 'lg:grid-cols-3' : ''
            }`}
          >
            {packages.map((pkg, index) => (
              <PackageCard
                key={pkg.slug}
                pkg={pkg}
                index={index}
                fallbackCta={content.customCtaLabel || 'Request a Quote'}
              />
            ))}
          </div>
        )}

        {content.disclaimer ? (
          <p className="mt-6 text-[0.6875rem] uppercase tracking-wider2 text-bone-muted/60">
            {content.disclaimer}
          </p>
        ) : null}
      </div>
    </section>
  );
}

function PackageCard({
  pkg,
  index,
  fallbackCta,
}: {
  pkg: PricingPackage;
  index: number;
  fallbackCta: string;
}) {
  const currency = normaliseCurrency(pkg.price.currency);
  const priceLabel = pkg.requestQuote ? null : formatPrice(pkg.price.amount, currency);

  // Extra currencies only render when they carry a real amount.
  const extraPrices = pkg.additionalPrices
    .map((entry) => formatPrice(entry.amount, entry.currency))
    .filter((label): label is string => Boolean(label));

  const ctaLabel = pkg.ctaLabel || (priceLabel ? 'Start a Project' : fallbackCta);
  const ctaHref = pkg.ctaHref || '#inquiry';
  const external = /^(https?:\/\/|mailto:|tel:)/i.test(ctaHref);

  return (
    <article
      className={`relative flex flex-col rounded-sm border p-6 transition-colors duration-500 sm:p-7 ${
        pkg.highlighted
          ? 'border-banana/55 bg-ink-800'
          : 'border-[color:var(--rule)] bg-ink-900 hover:border-[color:var(--rule-strong)]'
      }`}
      data-reveal
      data-reveal-delay={Math.min(index * 60, 240)}
    >
      {pkg.highlighted || pkg.badge ? (
        <div className="absolute -top-px left-6 right-6 flex items-center justify-between">
          <span />
          <span className="translate-y-[-50%] rounded-full bg-banana px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-wider2 text-ink">
            {pkg.badge || 'Highlighted'}
          </span>
        </div>
      ) : null}

      <h3 className="display-sm text-bone">{pkg.name}</h3>

      {pkg.description ? (
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-bone-muted">{pkg.description}</p>
      ) : null}

      <div className="mt-6 border-y border-[color:var(--rule)] py-5">
        {priceLabel ? (
          <p className="flex flex-wrap items-baseline gap-2">
            <span className="display text-[clamp(2rem,6vw,2.9rem)] leading-none text-bone">
              {priceLabel}
            </span>
            {pkg.unit ? (
              <span className="text-[0.6875rem] uppercase tracking-wider2 text-bone-muted">
                {pkg.unit}
              </span>
            ) : null}
          </p>
        ) : (
          <p className="display text-[clamp(1.5rem,4.4vw,2rem)] leading-none text-bone">
            Request a Quote
          </p>
        )}

        {extraPrices.length > 0 ? (
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem] tabular text-bone-muted">
            {extraPrices.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </p>
        ) : null}
      </div>

      {pkg.deliverables.length > 0 ? (
        <ul className="mt-5 flex-1 space-y-2.5">
          {pkg.deliverables.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-[0.8125rem] text-bone-dim">
              <Check
                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                  pkg.highlighted ? 'text-banana' : 'text-bone-muted'
                }`}
                strokeWidth={2.5}
              />
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex-1" />
      )}

      <a
        href={ctaHref}
        className={`mt-7 w-full ${
          pkg.highlighted ? 'btn bg-banana text-ink hover:bg-banana-light' : 'btn-ghost'
        }`}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {ctaLabel}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </a>
    </article>
  );
}
