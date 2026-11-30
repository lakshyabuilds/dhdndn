import { ArrowUpRight } from 'lucide-react';

import type { SiteSettings } from '@/lib/types';

/**
 * Footer.
 *
 * Three external links in a row, then the copyright. Deliberately minimal —
 * no sitemap, no newsletter block. The reference ends on the contact form and
 * this is the last line after it.
 */
export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="border-t border-white/[0.08] bg-black py-8">
      <div className="mx-auto max-w-md px-5 sm:px-0">
        {settings.socialLinks.length > 0 ? (
          <ul className="flex flex-wrap items-center justify-between gap-3">
            {settings.socialLinks.map((link) => (
              <li key={`${link.label}-${link.href}`}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[0.8125rem] font-bold text-white"
                >
                  {link.label}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        {settings.footerDescription ? (
          <p className="mt-5 text-[0.75rem] leading-relaxed text-text-dim">
            {settings.footerDescription}
          </p>
        ) : null}

        {settings.copyright ? (
          <p className="mt-3 text-[0.6875rem] leading-relaxed text-text-dim">
            {settings.copyright}
          </p>
        ) : null}
      </div>
    </footer>
  );
}
