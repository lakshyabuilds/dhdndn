'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';

import type { SiteSettings } from '@/lib/types';
import { whatsappLink } from '@/lib/contact';

/**
 * Sticky mobile action bar.
 *
 * On a phone the studio's phone number is the single most valuable control.
 * The bar appears after the hero (so it never covers the opening frame) and
 * hides once the visitor reaches the inquiry form or the final CTA.
 *
 * Rendered only below `sm` — desktop keeps its header CTA.
 */
export function MobileCtaBar({ settings }: { settings: SiteSettings }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('top');
    const inquiry = document.getElementById('inquiry');
    const contact = document.getElementById('contact');

    let frame = 0;
    const update = () => {
      frame = 0;
      const past = window.scrollY > (hero?.offsetHeight ?? 520) * 0.85;

      // Hide when either destination is on screen.
      const blockTop = (element: HTMLElement | null) =>
        element ? element.getBoundingClientRect().top < window.innerHeight * 0.92 : false;

      const atDestination = blockTop(inquiry) || blockTop(contact);
      setVisible(past && !atDestination);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const ctaHref = settings.heroButtonDestination || '#inquiry';
  const wa = whatsappLink(settings.whatsappNumber, `Hi ${settings.brandName || 'Techiral'}, I'd like to discuss a commercial.`);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[color:var(--rule)] bg-ink-950/90 backdrop-blur-xl transition-transform duration-500 ease-editorial sm:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!visible}
    >
      <div className={`shell flex items-stretch gap-2.5 ${visible ? '' : 'pointer-events-none'}`}>
        <a
          href={ctaHref}
          className="btn my-2.5 flex-1 !px-4 bg-banana text-ink hover:bg-banana-light"
          tabIndex={visible ? undefined : -1}
        >
          {settings.heroButtonText || 'Start a Project'}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>

        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="my-2.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border border-[color:var(--rule-strong)] text-bone"
            aria-label="Message on WhatsApp"
            tabIndex={visible ? undefined : -1}
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        ) : null}
      </div>
      {/* iOS home-indicator clearance */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </div>
  );
}
