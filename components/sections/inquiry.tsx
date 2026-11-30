'use client';

import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { mailtoLink, whatsappLink } from '@/lib/contact';
import type { Inquiry, SiteSettings } from '@/lib/types';

/**
 * Inquiry.
 *
 * The conversion point. Two routes, because buyers differ: a form for people
 * who want to write a brief, and WhatsApp for people who want to ask one
 * question first. Both are one tap.
 *
 * The form is a mailto composer rather than a fake submit. On a static site
 * with no backend, a form that silently fails is worse than an honest email
 * draft — and it costs nothing to run.
 */
export function InquirySection({
  content,
  settings,
}: {
  content: Inquiry;
  settings: SiteSettings;
}) {
  const [sent, setSent] = useState(false);
  const brand = settings.brandName || 'Techiral';
  const wa = whatsappLink(settings.whatsapp, `Hi ${brand}, I'd like to discuss a commercial.`);

  const [form, setForm] = useState({ name: '', brandName: '', brief: '' });

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = [
      `Name: ${form.name}`,
      `Brand: ${form.brandName}`,
      '',
      'Brief:',
      form.brief,
    ].join('\n');

    const href = mailtoLink(settings.email, `New commercial brief — ${form.brandName || brand}`, body);
    if (href) window.location.href = href;
    setSent(true);
  };

  const field =
    'w-full rounded-2xl border border-white/[0.09] bg-ink-850/80 px-4 py-3.5 text-sm text-bone placeholder:text-bone-muted/45 transition-colors duration-300 focus:border-banana/70 focus:outline-none';

  return (
    <section id="inquiry" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Start a project'}
          heading={content.heading || 'Tell me what you are launching.'}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="card flex flex-col p-6 sm:p-8 lg:col-span-5">
            {content.bullets.length > 0 ? (
              <ul className="space-y-3">
                {content.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-[0.8125rem] text-bone-dim">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-banana" strokeWidth={2.5} aria-hidden />
                    {bullet}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-auto space-y-2 pt-8">
              {wa ? (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn w-full border border-white/12 bg-white/[0.04] text-bone hover:bg-white/[0.08]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Message on WhatsApp
                </a>
              ) : null}

              {settings.email && mailtoLink(settings.email, `Project inquiry — ${brand}`) ? (
                <a href={mailtoLink(settings.email, `Project inquiry — ${brand}`)!} className="btn-ghost w-full">
                  {settings.email}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}

              {settings.responseTime ? (
                <p className="pt-2 text-center text-[0.6875rem] text-bone-muted/70">
                  {settings.responseTime}
                </p>
              ) : null}
            </div>
          </div>

          <div className="card p-6 sm:p-8 lg:col-span-7">
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-banana text-ink">
                  <Check className="h-5 w-5" strokeWidth={3} />
                </span>
                <p className="mt-4 display-sm text-bone">
                  {content.successMessage || 'Your email draft is open.'}
                </p>
                {settings.responseTime ? (
                  <p className="mt-2 text-sm text-bone-muted">{settings.responseTime}</p>
                ) : null}
              </div>
            ) : (
              <form onSubmit={onSubmit} className="flex h-full flex-col gap-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-[0.6875rem] text-bone-muted">Your name</span>
                    <input
                      required
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      className={field}
                      placeholder="Name"
                      autoComplete="name"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[0.6875rem] text-bone-muted">Brand</span>
                    <input
                      value={form.brandName}
                      onChange={(event) => setForm({ ...form, brandName: event.target.value })}
                      className={field}
                      placeholder="Company"
                      autoComplete="organization"
                    />
                  </label>
                </div>

                <label className="flex flex-1 flex-col">
                  <span className="mb-1.5 block text-[0.6875rem] text-bone-muted">
                    What are you launching?
                  </span>
                  <textarea
                    required
                    value={form.brief}
                    onChange={(event) => setForm({ ...form, brief: event.target.value })}
                    rows={5}
                    className={`${field} min-h-[8rem] flex-1 resize-none`}
                    placeholder="Product, market, deadline, and anything you already know about the angle."
                  />
                </label>

                <button type="submit" className="btn bg-banana text-ink hover:bg-banana-light">
                  Send the brief
                  <ArrowUpRight className="h-4 w-4" />
                </button>

                {content.formNote ? (
                  <p className="text-center text-[0.6875rem] leading-relaxed text-bone-muted/70">
                    {content.formNote}
                  </p>
                ) : null}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
