import { ArrowUpRight, Mail } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { formatPhone, mailtoLink, whatsappLink } from '@/lib/contact';
import type { FinalCta as FinalCtaContent, SiteSettings } from '@/lib/types';

/**
 * Closing frame — the strongest CTA on the page.
 *
 * Both destinations come from Website Settings (WhatsApp number, email), so
 * changing the number in the CMS changes every link on the site at once.
 */
export function FinalCta({
  content,
  settings,
}: {
  content: FinalCtaContent;
  settings: SiteSettings;
}) {
  const brand = settings.brandName || 'Techiral';
  const wa = whatsappLink(
    settings.whatsappNumber,
    `Hi ${brand}, I'd like to start a commercial project. Here is the brief:`
  );
  const mail = mailtoLink(
    settings.emailAddress,
    `Project inquiry — ${brand}`,
    'Hi,\n\nProject / product:\nAudience:\nLaunch date:\nFormats needed:\n\n'
  );

  return (
    <section id="contact" className="relative isolate overflow-hidden border-t border-[color:var(--rule)]">
      {content.backgroundImage ? (
        <div className="absolute inset-0 -z-10">
          <SmartImage
            src={content.backgroundImage}
            alt=""
            className="h-full w-full"
            imgClassName="object-cover opacity-25"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/85 via-ink-950/90 to-ink-950" />
        </div>
      ) : (
        <div className="absolute inset-0 -z-10 bg-ink-950">
          <div className="absolute inset-0 bg-[radial-gradient(110%_80%_at_50%_0%,#1a1a20_0%,#0a0a0d_55%,#050506_100%)]" />
        </div>
      )}

      <div className="shell flex flex-col items-start py-20 sm:py-28 lg:py-32">
        {content.eyebrow ? (
          <span className="mb-5 flex items-center gap-3">
            <span className="accent-rule" />
            <span className="eyebrow">{content.eyebrow}</span>
          </span>
        ) : null}

        <h2 className="display-xl max-w-4xl text-bone">
          {content.heading || 'Brief the studio.'}
        </h2>

        {content.description ? (
          <p className="mt-6 max-w-xl text-base leading-relaxed text-bone-dim sm:text-lg">
            {content.description}
          </p>
        ) : null}

        <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="btn w-full bg-banana text-ink hover:bg-banana-light sm:w-auto"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {content.whatsappLabel || 'Start on WhatsApp'}
              {settings.whatsappNumber ? (
                <span className="tabular hidden font-normal normal-case tracking-normal text-ink/60 sm:inline">
                  {formatPhone(settings.whatsappNumber)}
                </span>
              ) : null}
            </a>
          ) : null}

          {mail ? (
            <a href={mail} className="btn-ghost w-full sm:w-auto">
              <Mail className="h-4 w-4" />
              {content.emailLabel || 'Send an email'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>

        {content.note ? (
          <p className="mt-6 text-[0.6875rem] uppercase tracking-wider2 text-bone-muted/60">
            {content.note}
          </p>
        ) : null}
      </div>
    </section>
  );
}
