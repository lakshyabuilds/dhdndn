'use client';

import { useState } from 'react';

import { SmartImage } from '@/components/ui/smart-image';
import type { ProcessStep } from '@/lib/types';

/**
 * Process, to their reference.
 *
 * Their layout, matched: a numbered list on the left (01-05 in the accent
 * colour, a short title, a one-line description) and a single media panel on
 * the right that changes to the active step. On a phone the media panel sits
 * below the list and stays on the step you tap.
 *
 * Why this beats a horizontal card rail: the list is scannable in one glance,
 * and the media gives the process somewhere to breathe. A rail hides four of
 * five steps off-screen.
 */
export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const [active, setActive] = useState(0);

  const current = steps[Math.min(active, steps.length - 1)];
  const media = current?.image || '';

  return (
    <div className="shell">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        {/* ------------------------------------------------------ step list */}
        <ol className="lg:col-span-6">
          {steps.map((step, i) => {
            const isActive = i === active;
            return (
              <li key={step.slug}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  aria-current={isActive}
                  className="group flex w-full items-start gap-4 border-t border-white/[0.07] py-5 text-left transition-colors duration-300 last:border-b sm:gap-6 sm:py-6"
                >
                  <span
                    className={`mt-1 shrink-0 tabular text-[0.8125rem] font-semibold transition-colors duration-300 ${
                      isActive ? 'text-banana' : 'text-bone-muted/50'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-[1.0625rem] font-semibold leading-snug transition-colors duration-300 sm:text-lg ${
                        isActive ? 'text-bone' : 'text-bone-dim'
                      }`}
                    >
                      {step.title}
                    </span>
                    {step.description ? (
                      <span className="mt-1 block text-[0.875rem] leading-relaxed text-bone-muted">
                        {step.description}
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* ----------------------------------------------------- media panel */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 lg:self-start">
          <div className="media-frame grain relative ratio-4-3 overflow-hidden">
            {media ? (
              <SmartImage
                key={media}
                src={media}
                alt={current?.title || 'Production step'}
                className="absolute inset-0 h-full w-full fade-in-1200"
                imgClassName="object-cover"
                sizes="(max-width: 1024px) 100vw, 560px"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8">
                <span className="text-[0.75rem] text-bone-muted">
                  {current?.stepNumber ? `Step ${current.stepNumber}` : ''}
                </span>
                <p className="display-md max-w-xs text-bone/90">{current?.title}</p>
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/55 to-transparent" />

            {current?.detail ? (
              <p className="absolute bottom-4 left-4 right-4 text-[0.8125rem] leading-relaxed text-bone-soft/90">
                {current.detail}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
