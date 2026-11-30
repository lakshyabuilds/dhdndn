import { ArrowUpRight } from 'lucide-react';

import { InstagramIcon, LinkedInIcon, YouTubeIcon } from '@/components/ui/brand-icons';

import { formatPhone, mailtoLink, whatsappLink } from '@/lib/contact';
import type { SiteSettings } from '@/lib/types';

/**
 * Footer, to their reference.
 *
 * Their footer is one slim bar, not a sitemap: social pills on the left,
 * copyright on the right, everything on one line on desktop. It closes the
 * page instead of starting a second one.
 *
 * Deliberately contains NO link to the CMS — Pages CMS lives at
 * app.pagescms.org and is reached with GitHub authentication only.
 */
export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const brand = settings.brandName || 'Techiral';
  const wa = whatsappLink(settings.whatsappNumber, `Hi ${brand}, I'd like to discuss a commercial.`);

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
  ].filter(Boolean) as {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];

  return (
    <footer className="border-t border-white/[0.07] bg-ink-950">
      <div className="shell flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:py-8">
        {/* -------------------------------------------------- social pills */}
        <div className="flex flex-wrap items-center gap-2">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-pill border border-white/[0.12] px-3.5 py-2 text-[0.75rem] font-medium text-bone-dim transition-colors duration-300 hover:border-white/30 hover:text-bone"
            >
              <social.icon className="h-3.5 w-3.5" />
              {social.label}
              <ArrowUpRight className="h-3 w-3 text-bone-muted" />
            </a>
          ))}

          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-pill border border-[color:var(--accent-rule)] px-3.5 py-2 text-[0.75rem] font-medium text-banana transition-colors duration-300 hover:bg-[color:var(--accent-soft)]"
            >
              WhatsApp
              <span className="text-[0.6875rem] text-banana/60">
                {formatPhone(settings.whatsappNumber)}
              </span>
            </a>
          ) : null}

          {settings.emailAddress && mailtoLink(settings.emailAddress, `Project inquiry — ${brand} website`) ? (
            <a
              href={mailtoLink(settings.emailAddress, `Project inquiry — ${brand} website`)!}
              className="inline-flex items-center gap-2 rounded-pill border border-white/[0.12] px-3.5 py-2 text-[0.75rem] font-medium text-bone-dim transition-colors duration-300 hover:border-white/30 hover:text-bone"
            >
              Email
            </a>
          ) : null}
        </div>

        {/* ------------------------------------------------------ copyright */}
        <p className="shrink-0 text-[0.75rem] text-bone-muted/70">
          © {year} {brand}
          {settings.tagline ? ` — ${settings.tagline}` : ''}
        </p>
      </div>
    </footer>
  );
}
