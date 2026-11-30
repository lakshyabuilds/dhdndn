'use client';

import { useCallback, useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import type { NavLink, SiteSettings } from '@/lib/types';

/**
 * Sticky studio header.
 * Transparent over the hero, solid once the page scrolls.
 * Mobile: full-screen drawer with large tap targets.
 */
export function SiteHeader({
  settings,
  navLinks,
}: {
  settings: SiteSettings;
  /** Already filtered server-side to links whose section will render. */
  navLinks: NavLink[];
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock background scroll while the mobile drawer is open.
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  // Close on Escape and on resize to desktop.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  const links = navLinks ?? [];
  const brand = settings.brandName || 'Techiral';
  const ctaLabel = settings.heroButtonText || 'Start a Project';
  const ctaHref = settings.heroButtonDestination || '#inquiry';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-editorial ${
          scrolled || open
            ? 'border-b border-white/[0.07] bg-ink/85 backdrop-blur-2xl'
            : 'border-b border-transparent bg-gradient-to-b from-ink/80 via-ink/30 to-transparent'
        }`}
        style={{ height: 'var(--header-h)' }}
      >
        <div className="shell flex h-full items-center justify-between gap-6">
          {/* Wordmark / uploaded logo */}
          <a
            href="/"
            className="group flex items-center gap-3"
            aria-label={`${brand} — home`}
            onClick={close}
          >
            {settings.logo ? (
              <>
                {/* An upright or square mark is a badge next to the wordmark;
                    a wide horizontal lockup replaces it. Told apart by the
                    intrinsic ratio, so one CMS slot serves both. */}
                <SmartImage
                  src={settings.logoMobile || settings.logo}
                  alt={settings.logoAlt || brand}
                  className={`${settings.logoMobile ? 'h-8 w-6 sm:hidden' : 'hidden'} shrink-0`}
                  imgClassName="object-contain object-left"
                  priority
                />
                <SmartImage
                  src={settings.logo}
                  alt={settings.logoAlt || brand}
                  className={`${settings.logoMobile ? 'hidden sm:block' : 'block'} h-9 w-7 max-w-[11rem] shrink-0`}
                  imgClassName="object-contain object-left"
                  priority
                />
                <span className="flex items-baseline gap-2">
                  <span className="display text-[1.4rem] leading-none tracking-[0.02em] text-bone transition-colors group-hover:text-white">
                    {brand}
                  </span>
                  <span className="hidden text-[0.5625rem] font-medium text-bone-muted sm:block">
                    AI Commercial
                    <br />
                    Production
                  </span>
                </span>
              </>
            ) : (
              <span className="flex items-baseline gap-2">
                <span className="display text-[1.55rem] leading-none tracking-[0.02em] text-bone transition-colors group-hover:text-white">
                  {brand}
                </span>
                <span className="hidden text-[0.5625rem] font-medium text-bone-muted sm:block">
                  AI Commercial
                  <br />
                  Production
                </span>
              </span>
            )}
          </a>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {links.map((link) => (
              <a
                key={`${link.label}-${link.href}`}
                href={link.href}
                className="rounded-pill px-3 py-2 text-[0.75rem] font-medium tracking-wide text-bone-dim transition-colors duration-300 hover:bg-white/[0.05] hover:text-bone"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a href={ctaHref} className="btn btn-sm hidden bg-banana text-ink hover:bg-banana-light lg:inline-flex">
              {ctaLabel}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="flex h-12 w-12 items-center justify-center rounded-pill bg-bone text-ink transition-all duration-300 ease-editorial hover:scale-105 hover:bg-white active:scale-95 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 bg-ink transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
        style={{ paddingTop: 'var(--header-h)' }}
        aria-hidden={!open}
      >
        <div className="shell flex h-full flex-col justify-between overflow-y-auto pb-10 pt-8">
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((link, index) => (
              <a
                key={`${link.label}-${link.href}`}
                href={link.href}
                onClick={close}
                className={`group flex items-center justify-between border-b border-white/[0.07] py-5 transition-all duration-500 ease-editorial lg:py-6 ${
                  open ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
                }`}
                style={{ transitionDelay: open ? `${index * 55}ms` : '0ms' }}
              >
                <span className="flex items-baseline gap-3">
                  <span className="tabular text-[0.5625rem] text-banana">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="display text-[2.25rem] leading-none text-bone transition-colors group-hover:text-white">
                    {link.label}
                  </span>
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-pill border border-white/10 text-bone-muted transition-all duration-300 group-hover:border-banana/50 group-hover:text-banana">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            ))}
          </nav>

          <div className="mt-10 flex flex-col gap-3">
            <a href={ctaHref} onClick={close} className="btn w-full bg-banana text-ink hover:bg-banana-light">
              {ctaLabel}
              <ArrowUpRight className="h-4 w-4" />
            </a>
            {settings.emailAddress ? (
              <a
                href={`mailto:${settings.emailAddress}`}
                className="text-center text-xs  text-bone-muted"
              >
                {settings.emailAddress}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
