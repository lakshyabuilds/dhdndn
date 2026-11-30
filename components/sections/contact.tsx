'use client';

import { useState } from 'react';
import { ArrowUpRight, Loader2 } from 'lucide-react';

import type { SectionSetting, SiteSettings } from '@/lib/types';

/**
 * Contact.
 *
 * Provider-neutral: posts JSON to whatever endpoint is in
 * NEXT_PUBLIC_CONTACT_ENDPOINT. That works on Vercel and Netlify alike, and
 * with Formspree, Basin, Getform or any handler that accepts JSON.
 *
 * If no endpoint is configured, the form falls back to opening a mail draft
 * rather than pretending to send. A form that silently fails is worse than an
 * honest fallback.
 *
 * Validation is inline and accessible: aria-invalid plus a live region that
 * announces the outcome.
 */

type Status = 'idle' | 'sending' | 'sent' | 'error';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Contact({
  section,
  settings,
}: {
  section?: SectionSetting;
  settings: SiteSettings;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [values, setValues] = useState({ name: '', email: '', message: '' });

  const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? '';
  const heading = section?.heading || settings.contactHeading;

  const set = (key: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!values.name.trim()) return setError('Please enter your name.');
    if (!EMAIL.test(values.email.trim())) return setError('Please enter a valid email address.');
    if (values.message.trim().length < 10) return setError('A sentence or two about the project, please.');

    /* No endpoint: hand off to email so the enquiry is not lost. */
    if (!endpoint) {
      const subject = encodeURIComponent(`Project enquiry — ${values.name}`);
      const body = encodeURIComponent(
        `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`
      );
      window.location.href = `mailto:${settings.email}?subject=${subject}&body=${body}`;
      setStatus('sent');
      return;
    }

    setStatus('sending');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...values, source: 'website' }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      setStatus('sent');
      setValues({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
      setError(settings.contactErrorMessage);
    }
  };

  return (
    <section id="contact" className="py-[var(--section-y)]">
      <div className="shell relative">
        <span
          className="pointer-events-none absolute inset-x-0 -top-16 h-72"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,225,53,0.22) 0%, rgba(255,225,53,0.06) 40%, transparent 72%)',
          }}
          aria-hidden
        />

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <h2 className="display-lg text-balance text-white">
              {heading.split('\n').map((line, index) => (
                <span key={index} className="block">
                  {line}
                </span>
              ))}
            </h2>

            {settings.contactParagraph ? (
              <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-white/70 lg:text-base">
                {settings.contactParagraph}
              </p>
            ) : null}

            {settings.email ? (
              <a
                href={`mailto:${settings.email}`}
                className="mt-6 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-banana underline-offset-4 hover:underline"
              >
                {settings.email}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            ) : null}
          </div>

          <form onSubmit={submit} className="rounded-panel border border-white/[0.1] bg-base-card p-5 sm:p-7" noValidate>
            <div className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-[0.75rem] font-medium text-white/70">
                  {settings.contactNameLabel}
                </span>
                <input
                  className="field"
                  value={values.name}
                  onChange={set('name')}
                  placeholder={settings.contactNamePlaceholder}
                  autoComplete="name"
                  aria-invalid={status === 'error' && !values.name.trim() ? true : undefined}
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-[0.75rem] font-medium text-white/70">
                  {settings.contactEmailLabel}
                </span>
                <input
                  className="field"
                  type="email"
                  inputMode="email"
                  value={values.email}
                  onChange={set('email')}
                  placeholder={settings.contactEmailPlaceholder}
                  autoComplete="email"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-[0.75rem] font-medium text-white/70">
                  {settings.contactMessageLabel}
                </span>
                <textarea
                  className="field min-h-[7rem] resize-y"
                  value={values.message}
                  onChange={set('message')}
                  placeholder={settings.contactMessagePlaceholder}
                  rows={4}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={status === 'sending' || status === 'sent'}
              className="btn-cta mt-5 w-full disabled:opacity-70 sm:w-auto sm:px-10"
            >
              {status === 'sending' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  Sending
                </>
              ) : status === 'sent' ? (
                'Sent'
              ) : (
                settings.contactSubmitLabel
              )}
            </button>

            {/* Live region: announced without moving focus. */}
            <p aria-live="polite" className="mt-3 text-center text-[0.75rem] leading-relaxed">
              {status === 'sent' ? (
                <span className="text-banana">{settings.contactSuccessMessage}</span>
              ) : status === 'error' || error ? (
                <span className="text-red-400">{error}</span>
              ) : (
                <span className="text-text-dim">
                  Or email {settings.email ? <a className="underline" href={`mailto:${settings.email}`}>{settings.email}</a> : 'us'} directly.
                </span>
              )}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
