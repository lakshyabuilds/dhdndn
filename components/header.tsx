'use client';

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import type { SiteSettings } from '@/lib/types';

/**
 * Header.
 *
 * Mobile keeps the two-element bar the reference uses — brand and a circular
 * menu button — because a phone does not need a nav row competing with the
 * headline. Desktop gets the full horizontal nav plus the primary CTA, which
 * is what stops the page feeling like a phone layout on a 1440px screen.
 *
 * The drawer is Escape-closable, backdrop-closable and scroll-locked.
 */
export function Header({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const brand = settings.siteName || 'Techiral';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled ? 'bg-black/80 backdrop-blur-xl' : 'bg-black/40 backdrop-blur-md'
        }`}
        style={{ height: 'var(--header-h)' }}
      >
        <div className="shell flex h-full items-center justify-between gap-6">
          <a href="#top" className="flex items-center gap-2" aria-label={`${brand} — home`}>
            {settings.logo ? (
              <SmartImage
                src={settings.logo}
                alt=""
                className="h-7 w-7 shrink-0"
                imgClassName="object-contain"
                priority
              />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-banana text-[0.75rem] font-bold text-banana-ink">
                {brand.slice(0, 1)}
              </span>
            )}
            <span className="text-[0.9375rem] font-bold tracking-[-0.01em] text-white lg:text-base">
              {brand}
            </span>
          </a>

          {/* Desktop nav. Hidden below 1024px, where the drawer takes over. */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Sections">
            {settings.navLinks.map((link) => (
              <a
                key={`${link.label}-${link.href}`}
                href={link.href}
                className="rounded-pill px-3.5 py-2 text-[0.875rem] font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a href="#contact" className="btn-cta hidden min-h-[2.75rem] px-5 text-[0.8125rem] lg:inline-flex">
              Start a project
            </a>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-black transition-colors active:bg-white/85 lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={2.5} />
            </button>

            {/* Above 1024 the drawer is redundant, but the button stays for
                narrow desktops that want the full map. */}
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open full menu"
              aria-expanded={open}
              className="hidden h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/10 lg:flex"
            >
              <Menu className="h-5 w-5" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/70 backdrop-blur-sm"
          />

          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-base-card p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-[0.8125rem] font-medium text-text-dim">Menu</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>

            <nav className="mt-8 flex flex-col" aria-label="Sections">
              {settings.navLinks.map((link) => (
                <a
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-white/[0.07] py-4 text-[1.25rem] font-medium text-white last:border-0"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="btn-cta mt-auto w-full"
            >
              Start a project
            </a>
          </div>
        </div>
      ) : null}
    </>
  );
}
