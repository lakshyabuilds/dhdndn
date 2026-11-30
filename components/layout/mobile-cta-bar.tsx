'use client';

import { ArrowUpRight } from 'lucide-react';

import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { whatsappLink } from '@/lib/contact';
import type { SiteSettings } from '@/lib/types';

/**
 * Mobile sticky action bar.
 *
 * Two actions, both full-height, both legible. The earlier build shipped a bug
 * here: the label inherited `.btn-sm` inside an `items-stretch` row, so the
 * button collapsed onto its own text. The contract is therefore explicit —
 * `.btn` (never `.btn-sm`), `items-stretch`, and equal heights.
 */
export function MobileCtaBar({ settings }: { settings: SiteSettings }) {
  const brand = settings.brandName || 'Techiral';
  const wa = whatsappLink(settings.whatsapp, `Hi ${brand}, I'd like to discuss a commercial.`);

  return (
    <div
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink-950/95 px-4 pt-3 backdrop-blur-xl lg:hidden"
      role="region"
      aria-label="Contact"
    >
      <div className="flex items-stretch gap-2">
        <a
          href="#inquiry"
          className="btn flex-1 !px-4 bg-banana text-ink hover:bg-banana-light"
        >
          Start a Project
          <ArrowUpRight className="h-4 w-4" />
        </a>

        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message on WhatsApp"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border border-white/12 bg-white/[0.04] text-bone"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>
        ) : null}
      </div>
    </div>
  );
}
