import { ArrowUpRight } from 'lucide-react';

import type { FinalCta } from '@/lib/types';

/**
 * Final call.
 *
 * "Otherwise, what?" — the last frame. If the reader scrolled this far and did
 * not act, restate the offer in one line and give them one button.
 */
export function FinalCta({ content }: { content: FinalCta }) {
  if (!content.heading) return null;

  return (
    <section id="final-cta" className="relative overflow-hidden py-20 sm:py-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(ellipse 70% 80% at 50% 100%, rgba(245,225,74,0.10), transparent 70%)',
        }}
        aria-hidden
      />
      <div className="shell relative text-center">
        {content.eyebrow ? (
          <p className="text-[0.8125rem] font-medium text-bone-muted/80">{content.eyebrow}</p>
        ) : null}
        <h2 className="mx-auto mt-4 max-w-3xl display-lg text-balance text-bone">{content.heading}</h2>
        {content.description ? (
          <p className="mx-auto mt-4 max-w-xl text-[0.9375rem] leading-relaxed text-bone-muted">
            {content.description}
          </p>
        ) : null}

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={content.primaryHref}
            className="btn w-full bg-banana text-ink hover:bg-banana-light sm:w-auto"
          >
            {content.primaryLabel}
            <ArrowUpRight className="h-4 w-4" />
          </a>
          {content.secondaryLabel && content.secondaryHref ? (
            <a href={content.secondaryHref} className="btn-ghost w-full sm:w-auto">
              {content.secondaryLabel}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
