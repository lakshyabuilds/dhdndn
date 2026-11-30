import { ArrowUpRight } from 'lucide-react';

import type { SiteSettings } from '@/lib/types';

/**
 * Footer.
 *
 * Brand line and copyright on the left, social links on the right — one row on
 * desktop, stacked on a phone. Deliberately minimal: no sitemap, no newsletter.
 * The page ends on the contact form and this is the last line after it.
 */
export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="border-t border-white/[0.08] bg-black py-10">
      <div className="shell flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {settings.footerDescription ? (
            <p className="max-w-xs text-[0.75rem] leading-relaxed text-text-dim">
              {settings.footerDescription}
            </p>
          ) : null}

          {settings.copyright ? (
            <p className="mt-2 text-[0.6875rem] leading-relaxed text-text-dim">
              {settings.copyright}
            </p>
          ) : null}
        </div>

        {settings.socialLinks.length > 0 ? (
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {settings.socialLinks.map((link) => (
              <li key={`${link.label}-${link.href}`}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[2.75rem] items-center gap-1 text-[0.8125rem] font-semibold text-white/80 transition-colors hover:text-banana"
                >
                  {link.label}
                  <ArrowUpRight className="h-3 w-3" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </footer>
  );
}
