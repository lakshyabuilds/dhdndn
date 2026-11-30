'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import type { SiteSettings } from '@/lib/types';

const DEFAULT_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#inquiry' },
];

/**
 * Sticky header.
 *
 * Transparent over the hero so the wall of work reaches the top edge, then a
 * solid blurred bar once scrolled. The logo is a small mark plus the wordmark:
 * a tall mark alone is unreadable at this size, and dropping the wordmark
 * leaves the brand unnamed in the one place everyone looks.
 */
export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const brand = settings.brandName || 'Techiral';
  const links = settings.navLinks.length > 0 ? settings.navLinks : DEFAULT_LINKS;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open
          ? 'border-b border-white/[0.07] bg-ink/85 backdrop-blur-2xl'
          : 'border-b border-transparent'
      }`}
      style={{ height: 'var(--header-h)' }}
    >
      <div className="shell flex h-full items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${brand} — home`}>
          {settings.logo ? (
            <>
              <SmartImage
                src={settings.logoMobile || settings.logo}
                alt={settings.logoAlt || brand}
                className="h-8 w-6 shrink-0 sm:hidden"
                imgClassName="object-contain object-left"
                priority
              />
              <SmartImage
                src={settings.logo}
                alt={settings.logoAlt || brand}
                className="hidden h-9 w-7 shrink-0 sm:block"
                imgClassName="object-contain object-left"
                priority
              />
            </>
          ) : null}

          <span className="flex items-baseline gap-2">
            <span className="display text-[1.4rem] leading-none tracking-[0.02em] text-bone transition-colors group-hover:text-white">
              {brand}
            </span>
            <span className="hidden text-[0.5625rem] font-medium leading-tight text-bone-muted sm:block">
              AI Commercial
              <br />
              Production
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {links.map((link) => (
            <a
              key={`${link.label}-${link.href}`}
              href={link.href}
              className="rounded-pill px-2 py-2 text-[0.78rem] font-medium text-bone-dim transition-colors duration-300 hover:text-bone"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="#inquiry" className="btn btn-sm hidden bg-banana text-ink hover:bg-banana-light lg:inline-flex">
            Start a project
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-pill border border-white/12 text-bone lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-white/[0.07] bg-ink/97 lg:hidden">
          <nav className="shell flex flex-col py-4" aria-label="Mobile">
            {links.map((link) => (
              <a
                key={`m-${link.label}-${link.href}`}
                href={link.href}
                onClick={close}
                className="border-b border-white/[0.05] py-3.5 text-[0.95rem] text-bone-dim last:border-0"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
