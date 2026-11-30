import type { Metadata, Viewport } from 'next';

import '@fontsource-variable/inter/wght.css';
import './globals.css';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { MobileCtaBar } from '@/components/layout/mobile-cta-bar';
import { RevealObserver } from '@/components/ui/reveal-observer';
import { StructuredData } from '@/components/seo/structured-data';
import { getSettings, getSiteData } from '@/lib/content';

/**
 * Only used to make image paths absolute during a local build. In production
 * the owner sets the real domain in Pages CMS → Website Settings, and that
 * value always wins. Never guess a deploy domain here.
 */
const FALLBACK_ORIGIN = 'http://localhost:3000';

export const viewport: Viewport = {
  themeColor: '#08080a',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export function generateMetadata(): Metadata {
  const settings = getSettings();

  const siteName = settings.brandName || 'Techiral';
  const title = settings.seoTitle || `${siteName} — AI Commercial Production Studio`;
  const description =
    settings.seoDescription ||
    'Professionally directed AI video advertisements, produced by Techiral.';
  const ogImage = settings.ogImage || settings.heroBackgroundPoster || undefined;

  const siteUrl =
    settings.siteUrl && /^https?:\/\//i.test(settings.siteUrl)
      ? settings.siteUrl.replace(/\/$/, '')
      : FALLBACK_ORIGIN;

  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s — ${siteName}` },
    description,
    applicationName: siteName,
    authors: settings.founderName ? [{ name: settings.founderName }] : undefined,
    creator: siteName,
    generator: 'Next.js',
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      siteName,
      title,
      description,
      url: '/',
      locale: 'en_US',
      images: ogImage ? [{ url: ogImage, alt: siteName }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
    robots: { index: true, follow: true },
    icons: settings.favicon
      ? {
          icon: [{ url: settings.favicon }],
          shortcut: settings.favicon,
          apple: settings.favicon,
        }
      : undefined,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const data = getSiteData();

  return (
    <html lang="en">
      <body className="min-h-svh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-pill focus:bg-banana focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-ink"
        >
          Skip to content
        </a>

        <SiteHeader settings={data.settings} />

        <main id="main">{children}</main>

        <SiteFooter settings={data.settings} />

        <MobileCtaBar settings={data.settings} />
        <RevealObserver />
        <StructuredData settings={data.settings} projects={data.projects} />
      </body>
    </html>
  );
}
