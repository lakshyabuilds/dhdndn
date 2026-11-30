import {
  Briefcase,
  Building2,
  Home,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Shirt,
  Car,
  UtensilsCrossed,
  Dumbbell,
  Package,
  type LucideIcon,
} from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import type { AudienceSection as AudienceContent } from '@/lib/types';

/**
 * Who we help, to their reference.
 *
 * Their block: a centered heading, one supporting line, then four columns
 * separated by hairlines — a small circled icon, a title, and a one-line
 * qualifier. No cards, no borders around the group. It reads as a list of
 * facts rather than a sales pitch, which is why it works.
 *
 * The section only renders when items exist; an empty "who we help" is worse
 * than none, because it implies the studio has never been chosen.
 */
const ICONS: Record<string, LucideIcon> = {
  shirt: Shirt,
  shoppingbag: ShoppingBag,
  sparkles: Sparkles,
  home: Home,
  briefcase: Briefcase,
  building: Building2,
  stethoscope: Stethoscope,
  car: Car,
  utensils: UtensilsCrossed,
  dumbbell: Dumbbell,
  package: Package,
};

export function Audience({ content }: { content: AudienceContent }) {
  if (content.items.length === 0) return null;

  return (
    <section id="audience" className="section">
      <div className="shell">
        <SectionHeading
          align="center"
          eyebrow={content.eyebrow || 'Who we help'}
          heading={content.heading || 'Brands that need to move fast.'}
          description={content.description}
        />

        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
          {content.items.slice(0, 8).map((item, i) => {
            const Icon = ICONS[item.icon.toLowerCase()] ?? Sparkles;
            return (
              <li
                key={`${item.title}-${i}`}
                className="border-t border-white/[0.09] pt-4"
                data-reveal
                data-reveal-delay={Math.min(i * 50, 200)}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-pill border border-white/[0.12] text-bone-muted">
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>

                <p className="mt-3 text-[0.9375rem] font-semibold leading-snug text-bone">
                  {item.title}
                </p>
                {item.detail ? (
                  <p className="mt-1 text-[0.8125rem] leading-relaxed text-bone-muted">
                    {item.detail}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
