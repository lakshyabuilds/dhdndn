'use client';

import { useEffect, useRef, useState } from 'react';

import { SmartImage } from '@/components/ui/smart-image';
import type { ProcessStep } from '@/lib/types';

/**
 * Process rail.
 *
 * On phones each step is a snap-scrolling card so the timeline never becomes a
 * 5-screen-tall list. On desktop the rail becomes a horizontal timeline with a
 * progress hairline. Zero layout libraries: scroll-snap plus one rAF listener.
 */
export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const max = rail.scrollWidth - rail.clientWidth;
      setProgress(max > 0 ? Math.min(1, Math.max(0, rail.scrollLeft / max)) : 1);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    rail.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      rail.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [steps.length]);

  return (
    <div className="relative">
      <div
        ref={railRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:gap-6 sm:px-8 lg:px-12 xl:mx-auto xl:max-w-content"
      >
        {steps.map((step, index) => {
          const number = step.stepNumber || index + 1;
          return (
            <article
              key={step.slug}
              className="group relative w-[78vw] shrink-0 snap-start border-t border-[color:var(--rule-strong)] pt-5 sm:w-[46vw] lg:w-[30%] xl:w-[calc((100%-4.5rem)/4)]"
              data-reveal
              data-reveal-delay={Math.min(index * 70, 280)}
            >
              <div className="flex items-baseline justify-between">
                <span className="display text-[2.4rem] leading-none text-bone/25 transition-colors duration-500 group-hover:text-banana">
                  {String(number).padStart(2, '0')}
                </span>
                <span className="h-px w-8 bg-[color:var(--accent-rule)]" />
              </div>

              <h3 className="mt-4 text-lg font-semibold tracking-[-0.01em] text-bone">
                {step.title}
              </h3>

              {step.description ? (
                <p className="mt-2 text-sm leading-relaxed text-bone-muted">{step.description}</p>
              ) : null}

              {step.image ? (
                <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden rounded-sm">
                  <SmartImage
                    src={step.image}
                    alt={step.title}
                    className="absolute inset-0 h-full w-full"
                    imgClassName="transition-transform duration-[900ms] ease-editorial group-hover:scale-[1.04]"
                    sizes="(max-width: 640px) 78vw, (max-width: 1024px) 46vw, 30vw"
                  />
                </div>
              ) : null}

              {step.detail ? (
                <p className="mt-3 text-[0.6875rem] uppercase tracking-wider2 text-bone-muted/60">
                  {step.detail}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>

      {/* Mobile: swipe hint. Desktop: live progress hairline. */}
      <div className="shell mt-5 flex items-center gap-4">
        <div className="h-px flex-1 bg-bone/10">
          <div
            className="h-px origin-left bg-banana transition-transform duration-150"
            style={{ transform: `scaleX(${Math.max(progress, 0.04)})` }}
          />
        </div>
        <span className="text-[0.5625rem] uppercase tracking-wider3 text-bone-muted/60">
          {steps.length} stages
        </span>
      </div>
    </div>
  );
}
