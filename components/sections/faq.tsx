'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

import { SectionHead } from '@/components/sections/section-head';
import type { Faq, SectionSetting } from '@/lib/types';

/**
 * FAQ accordion.
 *
 * Each item holds its own state, so several answers can stay open at once —
 * which is what the reference does. The trigger is a real button with
 * aria-expanded and aria-controls; the panel is hidden rather than
 * unmounted so in-page search still finds the text.
 */
export function Faqs({ section, faqs }: { section?: SectionSetting; faqs: Faq[] }) {
  const [open, setOpen] = useState<Set<string>>(new Set());

  if (faqs.length === 0) return null;

  const toggle = (slug: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  return (
    <section id="faq" className="py-[var(--section-y)]">
      <SectionHead
        eyebrow={section?.eyebrow || 'FAQ'}
        heading={section?.heading || 'FAQ'}
        description={section?.description}
        glow
        glowStrong
      />

      <div className="shell mt-10 sm:mt-12">
        <div className="mx-auto max-w-3xl">
        {faqs.map((item) => {
          const isOpen = open.has(item.slug);
          return (
            <div key={item.slug} className="border-b border-white/[0.09]">
              <button
                type="button"
                onClick={() => toggle(item.slug)}
                aria-expanded={isOpen}
                aria-controls={`faq-${item.slug}`}
                className="flex min-h-[3.5rem] w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-banana"
              >
                <span className="text-[0.9375rem] font-bold leading-snug text-white lg:text-base">
                  {item.question}
                </span>
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                    isOpen
                      ? 'bg-banana text-banana-ink'
                      : 'border border-white/[0.16] text-white'
                  }`}
                  aria-hidden
                >
                  {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </span>
              </button>

              <div
                id={`faq-${item.slug}`}
                hidden={!isOpen}
                className="max-w-2xl pb-6 pr-10 text-[0.875rem] leading-relaxed text-text-muted lg:text-[0.9375rem]"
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
