import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { InstagramIcon, LinkedInIcon, YouTubeIcon, WhatsAppIcon } from '@/components/ui/brand-icons';
import { formatPhone, mailtoLink, whatsappLink } from '@/lib/contact';
import type { SiteSettings } from '@/lib/types';

/**
 * Footer.
 *
 * One slim band: who this is, where to reach them, what they do. Anything that
 * does not help a buyer act is not here.
 */
export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const brand = settings.brandName || 'Techiral';
  const year = new Date().getFullYear();
  const wa = whatsappLink(settings.whatsapp, `Hi ${brand}, I'd like to discuss a commercial.`);

  type FooterSocial = { label: string; icon: React.ComponentType<{ className?: string }>; href: string };

  const found = (pattern: RegExp, icon: FooterSocial['icon'], label: string): FooterSocial | null => {
    const match = settings.socialLinks.find((link) => pattern.test(link.label) || pattern.test(link.href));
    return match ? { label, icon, href: match.href } : null;
  };

  const socials: FooterSocial[] = [
    found(/instagram/i, InstagramIcon, 'Instagram'),
    found(/youtube/i, YouTubeIcon, 'YouTube'),
    found(/linkedin/i, LinkedInIcon, 'LinkedIn'),
    ...settings.otherSocialLinks.map((link) => ({
      label: link.label,
      icon: ArrowUpRight as FooterSocial['icon'],
      href: link.href,
    })),
  ].filter((entry): entry is FooterSocial => entry !== null);

  return (
    <footer className="mt-8 border-t border-white/[0.07] bg-ink-950">
      <div className="shell py-12 sm:py-14">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="display text-[1.4rem] leading-none text-bone">{brand}</p>
            <p className="mt-3 text-[0.8125rem] leading-relaxed text-bone-muted">
              {settings.tagline || 'Cinematic AI ads built to convert.'}
            </p>

            {socials.length > 0 ? (
              <ul className="mt-5 flex flex-wrap items-center gap-2">
                {socials.map(({ label, icon: Icon, href }) => (
                  <li key={`${label}-${href}`}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-10 w-10 items-center justify-center rounded-pill border border-white/10 bg-white/[0.03] text-bone-muted transition-colors duration-300 hover:border-white/25 hover:text-bone"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:gap-12">
            <div>
              <p className="text-[0.6875rem] font-medium tracking-wide text-bone-muted/60">
                Start a project
              </p>
              <ul className="mt-3 space-y-2 text-sm text-bone-dim">
                {settings.email && mailtoLink(settings.email, `Project inquiry — ${brand}`) ? (
                  <li>
                    <a
                      className="link-accent"
                      href={mailtoLink(settings.email, `Project inquiry — ${brand}`)!}
                    >
                      {settings.email}
                    </a>
                  </li>
                ) : null}
                {wa ? (
                  <li>
                    <a className="link-accent inline-flex items-center gap-1.5" href={wa} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </li>
                ) : null}
                {settings.phone ? <li className="text-bone-muted">{formatPhone(settings.phone)}</li> : null}
              </ul>
            </div>

            <div>
              <p className="text-[0.6875rem] font-medium tracking-wide text-bone-muted/60">
                Studio
              </p>
              <ul className="mt-3 space-y-2 text-sm text-bone-dim">
                <li>
                  <Link className="link-accent" href="#work">
                    Work
                  </Link>
                </li>
                <li>
                  <Link className="link-accent" href="#pricing">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link className="link-accent" href="#faq">
                    FAQ
                  </Link>
                </li>
                {settings.location ? <li className="text-bone-muted">{settings.location}</li> : null}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 text-[0.75rem] text-bone-muted/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {brand}
            {settings.footerNote ? ` — ${settings.footerNote}` : ''}
          </p>
          {settings.responseTime ? <p>{settings.responseTime}</p> : null}
        </div>
      </div>
    </footer>
  );
}
