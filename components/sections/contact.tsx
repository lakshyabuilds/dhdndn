'use client';

import { useState } from 'react';
import { ArrowUpRight, Loader2 } from 'lucide-react';

import type { SectionSetting, SiteSettings } from '@/lib/types';

/**
 * Contact.
 *
 * Three delivery paths, in priority order, and the visitor is always told which
 * one actually happened:
 *
 *   1. NEXT_PUBLIC_CONTACT_ENDPOINT set  → POST JSON. Works identically on
 *      Vercel and Netlify because it is a plain cross-origin fetch, not a
 *      platform function. This is the path a production deploy should use.
 *      On Netlify the endpoint can just be "/" — the form below carries the
 *      `data-netlify` attributes and hidden form-name, so Netlify stores the
 *      submission in its own dashboard with no third-party service and no
 *      account. Set `NEXT_PUBLIC_CONTACT_ENDPOINT=/` in Netlify's env and the
 *      same code posts to the Netlify form handler. Vercel ignores the
 *      attribute, which is why the endpoint stays configurable.
 *   2. No endpoint, but a site email set  → pre-filled mail draft. Note the
 *      copy: it says the draft was opened, never "sent". The browser cannot
 *      know whether a mail client actually delivered anything, and claiming it
 *      did would be a lie in the one place a buyer needs the truth.
 *   3. Neither configured → the submit is disabled with a visible reason,
 *      rather than composing a `mailto:` with no recipient and reporting
 *      success.
 *
 * Per-field validation is inline, on blur and on submit, with aria-invalid and
 * aria-describedby. Outcome is announced through a polite live region.
 */

type Status = 'idle' | 'sending' | 'sent' | 'draft' | 'error';
type Field = 'name' | 'email' | 'message';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Contact({
  section,
  settings,
}: {
  section?: SectionSetting;
  settings: SiteSettings;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const [values, setValues] = useState<Record<Field, string>>({ name: '', email: '', message: '' });
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    name: false,
    email: false,
    message: false,
  });
  const [formError, setFormError] = useState('');

  const endpoint = (process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? '').trim();
  const email = settings.email.trim();
  /* A real address is required for the mailto path to go anywhere. */
  const hasMailbox = EMAIL_RE.test(email);
  const canDeliver = Boolean(endpoint) || hasMailbox;

  const heading = section?.heading || settings.contactHeading;

  function validate(field: Field, all = values): string {
    const value = all[field].trim();
    if (field === 'name') return value.length >= 2 ? '' : 'Please enter your name.';
    if (field === 'email') return EMAIL_RE.test(value) ? '' : 'Please enter a valid email address.';
    return value.length >= 10 ? '' : 'A sentence or two about the project, please.';
  }

  const errors: Record<Field, string> = {
    name: touched.name ? validate('name') : '',
    email: touched.email ? validate('email') : '',
    message: touched.message ? validate('message') : '',
  };

  const set = (field: Field) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (formError) setFormError('');
    if (status === 'error' || status === 'sent' || status === 'draft') setStatus('idle');
  };

  const blur = (field: Field) => () => setTouched((current) => ({ ...current, [field]: true }));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    setTouched({ name: true, email: true, message: true });

    const firstBad = (['name', 'email', 'message'] as Field[]).find((field) => validate(field));
    if (firstBad) {
      setStatus('idle');
      setFormError(validate(firstBad));
      /* Move focus to the offending field rather than leaving the visitor to
         hunt for the message. */
      document.getElementById(`contact-${firstBad}`)?.focus();
      return;
    }

    if (!canDeliver) {
      setStatus('error');
      setFormError(settings.contactErrorMessage || 'This form is not connected yet.');
      return;
    }

    /* Path 2 — mail draft. Deliberately reported as a draft, not a delivery. */
    if (!endpoint) {
      const subject = encodeURIComponent(`Project enquiry — ${values.name.trim()}`);
      const body = encodeURIComponent(
        `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\n\n${values.message.trim()}`
      );
      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
      setStatus('draft');
      return;
    }

    /* Path 1 — POST. Two body shapes, because the two realistic endpoints
       disagree about encoding:
         - Netlify's form handler (endpoint "/") expects urlencoded key/value
           pairs and silently returns 200 without storing anything otherwise.
         - Formspree / Basin / Getform / a custom API expect JSON.
       The endpoint value decides, so neither host needs different code. */
    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      message: values.message.trim(),
      source: 'website',
    };
    const netlifyForm = endpoint === '/';
    const body = netlifyForm
      ? new URLSearchParams({ 'form-name': 'contact', ...payload }).toString()
      : JSON.stringify(payload);

    setStatus('sending');
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: netlifyForm
          ? { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }
          : { 'Content-Type': 'application/json', Accept: 'application/json' },
        body,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      setStatus('sent');
      setValues({ name: '', email: '', message: '' });
      setTouched({ name: false, email: false, message: false });
    } catch {
      setStatus('error');
      setFormError(settings.contactErrorMessage);
    }
  };

  const busy = status === 'sending';
  const done = status === 'sent';

  return (
    <section id="contact" className="py-[var(--section-y)]">
      {/* Decorative glow. `inset-x-0` keeps it exactly the container's width,
          so it can never widen the document the way a percentage-overflow
          pseudo-element did. `contain: paint` stops it contributing overflow. */}
      <div className="shell relative">
        <span
          className="pointer-events-none absolute inset-x-0 -top-16 h-72"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,225,53,0.22) 0%, rgba(255,225,53,0.06) 40%, transparent 72%)',
            contain: 'paint',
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

            {hasMailbox ? (
              <a
                href={`mailto:${email}`}
                className="mt-6 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-banana underline-offset-4 hover:underline"
              >
                {email}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            ) : null}
          </div>

          <form
            name="contact"
            method="POST"
            data-netlify="true"
            onSubmit={submit}
            className="rounded-panel border border-white/[0.1] bg-base-card p-5 sm:p-7"
            noValidate
          >
            {/* Netlify reads this hidden input at build time to route the
                submission. Harmless on Vercel, which never parses it. */}
            <input type="hidden" name="form-name" value="contact" />
            <div className="space-y-4">
              <Field
                id="contact-name"
                label={settings.contactNameLabel || 'Name'}
                placeholder={settings.contactNamePlaceholder}
                value={values.name}
                onChange={set('name')}
                onBlur={blur('name')}
                error={errors.name}
                autoComplete="name"
                disabled={done}
              />

              <Field
                id="contact-email"
                label={settings.contactEmailLabel || 'Email'}
                placeholder={settings.contactEmailPlaceholder}
                value={values.email}
                onChange={set('email')}
                onBlur={blur('email')}
                error={errors.email}
                type="email"
                inputMode="email"
                autoComplete="email"
                disabled={done}
              />

              <Field
                id="contact-message"
                label={settings.contactMessageLabel || 'Message'}
                placeholder={settings.contactMessagePlaceholder}
                value={values.message}
                onChange={set('message')}
                onBlur={blur('message')}
                error={errors.message}
                multiline
                disabled={done}
              />
            </div>

            <button
              type="submit"
              disabled={busy || done || !canDeliver}
              className="btn-cta mt-5 w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-10"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  Sending
                </>
              ) : done ? (
                'Sent'
              ) : (
                settings.contactSubmitLabel || 'Send'
              )}
            </button>

            {/* One live region for every outcome, so a screen reader hears the
                result once, in the place the visitor is already looking. */}
            <p aria-live="polite" className="mt-3 text-[0.75rem] leading-relaxed">
              {status === 'sent' ? (
                <span className="text-banana">{settings.contactSuccessMessage}</span>
              ) : status === 'draft' ? (
                <span className="text-banana">
                  Your mail app should have opened with the message ready to send.
                </span>
              ) : formError || status === 'error' ? (
                <span className="text-red-400">{formError || settings.contactErrorMessage}</span>
              ) : !canDeliver ? (
                <span className="text-text-dim">
                  This form is not connected yet. {settings.email ? '' : 'Add a contact email in the CMS to enable it.'}
                </span>
              ) : (
                <span className="text-text-dim">
                  {hasMailbox ? (
                    <>
                      Or email{' '}
                      <a className="text-white/70 underline" href={`mailto:${email}`}>
                        {email}
                      </a>{' '}
                      directly.
                    </>
                  ) : null}
                </span>
              )}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

/**
 * A labelled field with its own error slot.
 *
 * The label is a real <label for>, the error is wired with
 * aria-describedby, and the input is marked aria-invalid — so the message is
 * not merely red text that a screen reader never announces.
 */
function Field({
  id,
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  type = 'text',
  inputMode,
  autoComplete,
  multiline = false,
  disabled = false,
}: {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur: () => void;
  error?: string;
  type?: string;
  inputMode?: 'email' | 'text';
  autoComplete?: string;
  multiline?: boolean;
  disabled?: boolean;
}) {
  const describedBy = error ? `${id}-error` : undefined;
  const shared = {
    id,
    name: id.replace('contact-', ''),
    value,
    onChange,
    onBlur,
    placeholder,
    disabled,
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': describedBy,
    className: `field ${error ? 'border-red-400/70' : ''}`,
  };

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.75rem] font-medium text-white/70">
        {label}
      </label>

      {multiline ? (
        <textarea {...shared} className={`${shared.className} min-h-[7rem] resize-y`} rows={4} />
      ) : (
        <input {...shared} type={type} inputMode={inputMode} autoComplete={autoComplete} />
      )}

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[0.6875rem] text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
