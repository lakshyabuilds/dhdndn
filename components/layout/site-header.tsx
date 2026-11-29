'use client';

import { useCallback, useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import type { SiteSettings } from '@/lib/types';

/**
 * Sticky studio header.
 * Transparent over the hero, solid once the page scrolls.
 * Mobile: full-screen drawer with large tap targets.
 */
export function SiteHeader({ settings }: { settings: SiteSettings }) {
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

  const links = settings.navLinks ?? [];
  const brand = settings.brandName || 'Techiral';
  const ctaLabel = settings.heroButtonText || 'Start a Project';
  const ctaHref = settings.heroButtonDestination || '#inquiry';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-editorial ${
          scrolled || open
            ? 'border-b border-[color:var(--rule)] bg-ink/90 backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-ink/70 to-transparent'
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
                <SmartImage
                  src={settings.logoMobile || settings.logo}
                  alt={settings.logoAlt || brand}
                  className={`${settings.logoMobile ? 'h-7 w-auto sm:hidden' : 'hidden'} `}
                  imgClassName="object-contain object-left"
                  priority
                />
                <SmartImage
                  src={settings.logo}
                  alt={settings.logoAlt || brand}
                  className={`${settings.logoMobile ? 'hidden sm:block' : 'block'} h-8 w-auto max-w-[11rem]`}
                  imgClassName="object-contain object-left"
                  priority
                />
              </>
            ) : (
              <span className="flex items-baseline gap-2">
                <span className="display text-[1.55rem] leading-none tracking-[0.02em] text-bone transition-colors group-hover:text-white">
                  {brand}
                </span>
                <span className="hidden text-[0.5rem] font-medium uppercase tracking-wider3 text-bone-muted sm:block">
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
                className="relative text-[0.75rem] font-medium uppercase tracking-wider2 text-bone-dim transition-colors duration-300 hover:text-bone after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-bone after:transition-all after:duration-300 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a href={ctaHref} className="btn-primary btn-sm hidden lg:inline-flex">
              {ctaLabel}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--rule-strong)] text-bone transition-colors hover:bg-white/[0.06] lg:hidden"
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
                className="flex items-center justify-between border-b border-[color:var(--rule)] py-5 text-bone transition-colors hover:text-white"
                style={{ transitionDelay: open ? `${index * 40}ms` : '0ms' }}
              >
                <span className="display text-[2rem] leading-none">{link.label}</span>
                <ArrowUpRight className="h-5 w-5 text-bone-muted" />
              </a>
            ))}
          </nav>

          <div className="mt-10 flex flex-col gap-3">
            <a href={ctaHref} onClick={close} className="btn-primary w-full">
              {ctaLabel}
              <ArrowUpRight className="h-4 w-4" />
            </a>
            {settings.emailAddress ? (
              <a
                href={`mailto:${settings.emailAddress}`}
                className="text-center text-xs uppercase tracking-wider2 text-bone-muted"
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
