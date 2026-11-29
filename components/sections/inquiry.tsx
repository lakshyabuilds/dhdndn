'use client';

import { useMemo, useState } from 'react';
import { ArrowUpRight, Mail, MessageCircle, ShieldCheck } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import { mailtoLink, normalisePhone, whatsappLink, formatPhone } from '@/lib/contact';
import type { InquiryOptions } from '@/lib/inquiry';
import type { SectionMeta, SiteSettings } from '@/lib/types';

/**
 * Project inquiry.
 *
 * There is no form backend, because one is not needed: the form validates
 * locally, composes a structured brief, and hands it to WhatsApp (or email)
 * with everything pre-filled. Nothing is stored, nothing leaves the device
 * until the visitor presses send inside WhatsApp.
 */
export function Inquiry({
  index,
  content,
  settings,
  options,
}: {
  index: string;
  content: SectionMeta;
  settings: SiteSettings;
  options: InquiryOptions;
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    projectType: '',
    format: '',
    budget: '',
    description: '',
  });
  const [touched, setTouched] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim());
  const nameValid = form.name.trim().length >= 2;
  const descriptionValid = form.description.trim().length >= 10;
  const valid = nameValid && emailValid && descriptionValid;

  const message = useMemo(() => {
    const lines = [
      `New project inquiry — ${settings.brandName || 'Techiral'}`,
      '',
      `Name: ${form.name.trim()}`,
      form.email.trim() ? `Email: ${form.email.trim()}` : '',
      form.company.trim() ? `Brand / company: ${form.company.trim()}` : '',
      form.projectType ? `Project type: ${form.projectType}` : '',
      form.format ? `Commercial format: ${form.format}` : '',
      form.budget ? `Approximate budget: ${form.budget}` : '',
      '',
      'Project description:',
      form.description.trim(),
    ].filter((line) => line !== '');
    return lines.join('\n');
  }, [form, settings.brandName]);

  const waHref = whatsappLink(settings.whatsappNumber, message);
  const mailHref = mailtoLink(
    settings.emailAddress,
    `Project inquiry — ${form.company.trim() || form.name.trim() || 'New campaign'}`,
    message
  );

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((previous) => ({ ...previous, [key]: event.target.value }));

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!valid || !waHref) return;
    window.open(waHref, '_blank', 'noopener,noreferrer');
  };

  const disabled = !normalisePhone(settings.whatsappNumber);

  return (
    <section id="inquiry" className="section scroll-mt-24">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Project Inquiry'}
          heading={content.heading || 'Start a project'}
          description={content.description}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* ---------------------------------------------------------- form */}
          <form
            onSubmit={onSubmit}
            noValidate
            className="rounded-sm border border-[color:var(--rule)] bg-ink-900 p-5 sm:p-8 lg:col-span-8"
            data-reveal
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <FieldText
                label="Name"
                required
                value={form.name}
                onChange={update('name')}
                placeholder="Your name"
                invalid={touched && !nameValid}
                autoComplete="name"
              />
              <FieldText
                label="Email"
                required
                type="email"
                value={form.email}
                onChange={update('email')}
                placeholder="you@brand.com"
                invalid={touched && !emailValid}
                autoComplete="email"
              />
              <FieldText
                label="Brand / company"
                value={form.company}
                onChange={update('company')}
                placeholder="Brand or company name"
                autoComplete="organization"
              />
              <FieldSelect
                label="Project type"
                value={form.projectType}
                onChange={update('projectType')}
                placeholder="Select a project type"
                options={options.projectTypes}
              />
              <FieldSelect
                label="Desired commercial format"
                value={form.format}
                onChange={update('format')}
                placeholder="Select a format"
                options={options.formats}
              />
              <div>
                <label
                  htmlFor="inquiry-budget"
                  className="mb-2 block text-[0.625rem] uppercase tracking-wider2 text-bone-muted"
                >
                  Approximate budget
                </label>
                <input
                  id="inquiry-budget"
                  type="text"
                  value={form.budget}
                  onChange={update('budget')}
                  placeholder="e.g. 50,000 or a range"
                  className="w-full rounded-sm border border-[color:var(--rule-strong)] bg-ink-850 px-3.5 py-3 text-sm text-bone placeholder:text-bone-muted/45 transition-colors focus:border-bone/60 focus:outline-none"
                />
                {options.budgetPresets.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {options.budgetPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setForm((previous) => ({ ...previous, budget: preset }))}
                        className="rounded-full border border-[color:var(--rule)] px-2.5 py-1 text-[0.625rem] tabular text-bone-muted transition-colors hover:border-bone/40 hover:text-bone"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="inquiry-description"
                className="mb-2 block text-[0.625rem] uppercase tracking-wider2 text-bone-muted"
              >
                Project description <span className="text-bone/50">*</span>
              </label>
              <textarea
                id="inquiry-description"
                rows={5}
                value={form.description}
                onChange={update('description')}
                placeholder="What are you launching, who is it for, and when does it need to go live?"
                className={`w-full resize-y rounded-sm border bg-ink-850 px-3.5 py-3 text-sm text-bone placeholder:text-bone-muted/45 transition-colors focus:outline-none ${
                  touched && !descriptionValid
                    ? 'border-red-400/60 focus:border-red-300'
                    : 'border-[color:var(--rule-strong)] focus:border-bone/60'
                }`}
                aria-invalid={touched && !descriptionValid ? true : undefined}
              />
              {touched && !descriptionValid ? (
                <p className="mt-1.5 text-[0.6875rem] text-red-300/90">
                  Add a little detail (at least 10 characters) so the reply can be specific.
                </p>
              ) : null}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={disabled}
                  className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send on WhatsApp
                </button>

                {mailHref ? (
                  <a
                    href={mailHref}
                    className="btn-ghost w-full justify-center sm:w-auto"
                    onClick={() => setTouched(true)}
                  >
                    <Mail className="h-4 w-4" />
                    Email instead
                  </a>
                ) : null}
              </div>

              <p className="flex items-center gap-1.5 text-[0.625rem] text-bone-muted/70">
                <ShieldCheck className="h-3.5 w-3.5" />
                Nothing is stored on a server.
              </p>
            </div>

            {disabled ? (
              <p className="mt-4 rounded-sm border border-amber-300/25 bg-amber-300/[0.06] px-3 py-2 text-[0.6875rem] text-amber-200/90">
                WhatsApp is not configured yet. Add the number in Pages CMS → Website Settings, or
                use the email button.
              </p>
            ) : null}
          </form>

          {/* ------------------------------------------------------ side card */}
          <aside className="flex flex-col gap-4 lg:col-span-4" data-reveal data-reveal-delay="120">
            <div className="rounded-sm border border-[color:var(--rule)] bg-ink-850 p-5 sm:p-6">
              <p className="eyebrow mb-3">Direct lines</p>
              {whatsappLink(settings.whatsappNumber) ? (
                <a
                  href={whatsappLink(settings.whatsappNumber, `Hi ${settings.brandName || 'Techiral'}, I have a project brief.`) ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 border-b border-[color:var(--rule)] py-3 transition-colors hover:text-white"
                >
                  <span>
                    <span className="block text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">
                      WhatsApp
                    </span>
                    <span className="mt-0.5 block text-sm text-bone">
                      {formatPhone(settings.whatsappNumber)}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-bone-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ) : null}

              {settings.emailAddress ? (
                <a
                  href={mailtoLink(settings.emailAddress, 'Project inquiry') ?? `mailto:${settings.emailAddress}`}
                  className="group flex items-center justify-between gap-3 py-3 transition-colors hover:text-white"
                >
                  <span className="min-w-0">
                    <span className="block text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">
                      Email
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-bone">
                      {settings.emailAddress}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-bone-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ) : null}
            </div>

            <div className="rounded-sm border border-[color:var(--rule)] bg-ink-900 p-5 sm:p-6">
              <p className="eyebrow mb-3">What happens next</p>
              <ol className="space-y-3">
                {[
                  'We read the brief and reply with questions or a direction.',
                  'You receive a fixed quote and a production timeline.',
                  'Direction, generation and post-production run in one pipeline.',
                  'Masters are delivered in every agreed aspect ratio.',
                ].map((step, index) => (
                  <li key={step} className="flex gap-3 text-[0.8125rem] leading-relaxed text-bone-muted">
                    <span className="tabular mt-px shrink-0 text-[0.625rem] text-bone-muted/50">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- controls */

function FieldText({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
  invalid = false,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  invalid?: boolean;
  autoComplete?: string;
}) {
  const id = `inquiry-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.625rem] uppercase tracking-wider2 text-bone-muted">
        {label} {required ? <span className="text-bone/50">*</span> : null}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        {...(autoComplete ? { autocomplete: autoComplete } : {})}
        aria-invalid={invalid || undefined}
        className={`w-full rounded-sm border bg-ink-850 px-3.5 py-3 text-sm text-bone placeholder:text-bone-muted/45 transition-colors focus:outline-none ${
          invalid
            ? 'border-red-400/60 focus:border-red-300'
            : 'border-[color:var(--rule-strong)] focus:border-bone/60'
        }`}
      />
    </div>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
  placeholder: string;
}) {
  const id = `inquiry-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.625rem] uppercase tracking-wider2 text-bone-muted">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={onChange}
          className="w-full appearance-none rounded-sm border border-[color:var(--rule-strong)] bg-ink-850 px-3.5 py-3 pr-9 text-sm text-bone transition-colors focus:border-bone/60 focus:outline-none"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-bone-muted"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
