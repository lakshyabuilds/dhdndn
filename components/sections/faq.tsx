'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import type { Faq as FaqContent } from '@/lib/types';

/**
 * FAQ.
 *
 * Objection handling, not filler. Each answer is written to remove a specific
 * reason not to buy. Accordion is a button with aria-expanded, so it works with
 * a keyboard and with a screen reader.
 */
export function Faq({ content }: { content: FaqContent }) {
  const [open, setOpen] = useState<number | null>(0);

  if (content.items.length === 0) return null;

  return (
    <section id="faq" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'FAQ'}
          heading={content.heading || 'The questions you actually ask.'}
          description={content.description}
        />

        <div className="mx-auto max-w-3xl divide-y divide-white/[0.07]">
          {content.items.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${index}`}
                  className="flex w-full items-start justify-between gap-4 py-5 text-left"
                >
                  <span className="text-[0.9375rem] font-medium text-bone">{item.question}</span>
                  {isOpen ? (
                    <Minus className="mt-0.5 h-4 w-4 shrink-0 text-banana" aria-hidden />
                  ) : (
                    <Plus className="mt-0.5 h-4 w-4 shrink-0 text-bone-muted" aria-hidden />
                  )}
                </button>
                <div
                  id={`faq-panel-${index}`}
                  hidden={!isOpen}
                  className="pb-5 pr-8 text-[0.875rem] leading-relaxed text-bone-muted"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
