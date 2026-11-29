'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import type { FaqItem, FaqSection } from '@/lib/types';

/**
 * FAQ.
 *
 * Native <details>-style accordion built as buttons + regions so the open/close
 * animation is controlled and the markup stays accessible. Everything is
 * CMS-driven; the section hides when no question is published.
 */
export function Faq({ index, content, items }: { index: string; content: FaqSection; items: FaqItem[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.slug ?? null);

  if (items.length === 0) return null;

  return (
    <section id="faq" className="section">
      <div className="shell">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <SectionHeading
              index={index}
              eyebrow={content.eyebrow || 'FAQ'}
              heading={content.heading || 'FAQ'}
              description={content.description}
              className="mb-0"
            />
            {content.contactPrompt ? (
              <div className="mt-6 border-t border-[color:var(--rule)] pt-5">
                <p className="text-sm leading-relaxed text-bone-muted">{content.contactPrompt}</p>
                <a
                  href="#inquiry"
                  className="mt-3 inline-flex text-[0.6875rem] font-semibold uppercase tracking-wider2 text-bone underline decoration-bone/30 underline-offset-4 transition-colors hover:decoration-bone"
                >
                  Send a brief
                </a>
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-8">
            <ul className="border-t border-[color:var(--rule)]">
              {items.map((item, index) => {
                const isOpen = open === item.slug;
                return (
                  <li key={item.slug} className="border-b border-[color:var(--rule)]" data-reveal data-reveal-delay={Math.min(index * 40, 200)}>
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? null : item.slug)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${item.slug}`}
                        id={`faq-button-${item.slug}`}
                        className="group flex w-full items-start justify-between gap-5 py-5 text-left transition-colors hover:text-white"
                      >
                        <span className="text-[0.9375rem] font-medium leading-snug text-bone sm:text-base">
                          {item.question}
                        </span>
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                            isOpen
                              ? 'rotate-45 border-banana bg-banana text-ink'
                              : 'border-[color:var(--rule-strong)] text-bone-muted group-hover:border-bone/50'
                          }`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={`faq-panel-${item.slug}`}
                      role="region"
                      aria-labelledby={`faq-button-${item.slug}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-editorial ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-2xl pb-5 pr-10 text-[0.875rem] leading-relaxed text-bone-muted">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
