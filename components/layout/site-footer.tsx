import { ArrowUpRight, Mail } from 'lucide-react';

import { InstagramIcon, LinkedInIcon, YouTubeIcon } from '@/components/ui/brand-icons';

import { displayUrl, formatPhone, mailtoLink, whatsappLink } from '@/lib/contact';
import type { SiteSettings } from '@/lib/types';

/**
 * Footer.
 *
 * Deliberately contains NO link to the CMS — Pages CMS lives at
 * app.pagescms.org and is reached with GitHub authentication only.
 */
export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const brand = settings.brandName || 'Techiral';
  const wa = whatsappLink(settings.whatsappNumber, `Hi ${brand}, I'd like to discuss a commercial.`);
  const mail = mailtoLink(settings.emailAddress, `Project inquiry — ${brand} website`);

  const socials = [
    settings.instagramUrl
      ? { label: 'Instagram', href: settings.instagramUrl, icon: InstagramIcon }
      : null,
    settings.youtubeUrl ? { label: 'YouTube', href: settings.youtubeUrl, icon: YouTubeIcon } : null,
    settings.otherSocialLinks?.find((link) => /linkedin/i.test(link.label))
      ? {
          label: 'LinkedIn',
          href: settings.otherSocialLinks.find((link) => /linkedin/i.test(link.label))!.url,
          icon: LinkedInIcon,
        }
      : null,
    ...(settings.otherSocialLinks ?? [])
      .filter((link) => !/linkedin/i.test(link.label))
      .map((link) => ({ label: link.label, href: link.url, icon: ArrowUpRight })),
  ].filter(Boolean) as { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[];

  return (
    <footer className="relative overflow-hidden border-t border-[color:var(--rule)] bg-ink-950">
      {/* Oversized wordmark — the sign-off frame. */}
      <div className="shell pt-16 sm:pt-20">
        <div className="flex flex-col gap-10 pb-12 lg:flex-row lg:justify-between lg:gap-16">
          <div className="max-w-sm">
            <a href="/" className="display text-[2rem] leading-none text-bone">
              {brand}
            </a>
            {settings.tagline ? (
              <p className="mt-1.5 flex items-center gap-2 text-[0.625rem] uppercase tracking-wider3 text-bone-muted">
                <span className="h-1 w-1 bg-banana" />
                {settings.tagline}
              </p>
            ) : null}
            {settings.footerDescription ? (
              <p className="mt-6 text-sm leading-relaxed text-bone-muted">
                {settings.footerDescription}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-14">
            <div>
              <h3 className="eyebrow mb-4">Contact</h3>
              <ul className="space-y-3 text-sm">
                {wa ? (
                  <li>
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-bone-dim transition-colors hover:text-banana"
                    >
                      <span className="h-3.5 w-3.5 rounded-full border border-current" aria-hidden />
                      {formatPhone(settings.whatsappNumber)}
                    </a>
                  </li>
                ) : null}
                {mail ? (
                  <li>
                    <a
                      href={mail}
                      className="inline-flex items-center gap-2 break-all text-bone-dim transition-colors hover:text-bone"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      {settings.emailAddress}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>

            <div>
              <h3 className="eyebrow mb-4">Studio</h3>
              <ul className="space-y-3 text-sm">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-bone-dim transition-colors hover:text-banana"
                    >
                      <social.icon className="h-3.5 w-3.5" />
                      {social.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#inquiry"
                    className="inline-flex items-center gap-2 text-bone-dim transition-colors hover:text-bone"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    Start a project
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Giant wordmark strip */}
        <div className="pointer-events-none select-none overflow-hidden border-t border-[color:var(--rule)] pt-6">
          <p className="display whitespace-nowrap text-[clamp(3.2rem,15vw,13rem)] leading-[0.8] text-bone/[0.055]">
            {brand}
          </p>
        </div>
      </div>

      <div className="shell flex flex-col gap-3 py-6 text-[0.6875rem] text-bone-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {brand}. All rights reserved.
          {settings.founderName ? ` Directed by ${settings.founderName}.` : ''}
        </p>
        <p className="tabular">
          {displayUrl(settings.youtubeUrl) ? (
            <a
              href={settings.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-bone"
            >
              {displayUrl(settings.youtubeUrl)}
            </a>
          ) : (
            <span className="uppercase tracking-wider2">AI Commercial Production Studio</span>
          )}
        </p>
      </div>
    </footer>
  );
}
