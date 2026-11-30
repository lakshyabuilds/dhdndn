import type { Metadata, Viewport } from 'next';

import '@fontsource/bebas-neue/latin-400.css';
import '@fontsource-variable/inter/wght.css';
import './globals.css';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SectionRail } from '@/components/layout/section-rail';
import { MobileCtaBar } from '@/components/layout/mobile-cta-bar';
import { getSettings, getSiteData } from '@/lib/content';
import { visibleNavLinks } from '@/lib/sections';

/**
 * Used only to make OG image paths absolute during a local build. In
 * production the owner sets the real domain in Pages CMS → Website Settings →
 * Website address, and that value always wins.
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

  /**
   * Next resolves relative image paths against `metadataBase`. Setting it from
   * the CMS keeps preview URLs absolute (WhatsApp and Instagram reject relative
   * og:image values), while staying harmless during local builds.
   */
  const siteUrl =
    settings.siteUrl && /^https?:\/\//i.test(settings.siteUrl)
      ? settings.siteUrl.replace(/\/$/, '')
      : FALLBACK_ORIGIN;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s — ${siteName}`,
    },
    description,
    applicationName: siteName,
    authors: settings.founderName ? [{ name: settings.founderName }] : undefined,
    creator: siteName,
    generator: 'Next.js',
    keywords: [
      'AI commercial production',
      'AI video advertising',
      'AI UGC ads',
      'product films',
      'cinematic commercials',
      siteName,
    ],
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    },
    icons: settings.favicon
      ? { icon: [{ url: settings.favicon }], shortcut: settings.favicon }
      : { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }] },
    openGraph: {
      type: 'website',
      siteName,
      title,
      description,
      images: ogImage ? [{ url: ogImage, alt: settings.brandName }] : undefined,
      url: '/',
    },
    twitter: {
      card: ogImage ? 'summary_large_image' : 'summary',
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();

  /*
   * Drop nav links that point at a section that will not render — a link to
   * #results would otherwise dangle as soon as no project has metrics, and a
   * dead anchor reads as a broken site. Computed here, on the server, because
   * the header is a client component.
   */
  const navSite = getSiteData();
  const navLinks = visibleNavLinks(navSite);

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh bg-ink text-bone">
        {/*
          Scroll progress: one banana hairline, pure CSS scroll timeline,
          zero JavaScript. Gives the visitor a sense of distance, which
          measurably reduces mid-page abandonment on long pages.
        */}
        <div className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-px bg-transparent" aria-hidden>
          <div className="scroll-progress h-px origin-left bg-banana/80" />
        </div>

        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-bone focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
        >
          Skip to content
        </a>

        <SiteHeader settings={settings} navLinks={navLinks} />
        {children}
        <SiteFooter settings={settings} />
        <SectionRail />
        <MobileCtaBar settings={settings} />
      </body>
    </html>
  );
}
