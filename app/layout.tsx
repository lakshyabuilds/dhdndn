import type { Metadata, Viewport } from 'next';
import Script from 'next/script';

import '@fontsource-variable/manrope';
import './globals.css';

import { RevealObserver } from '@/components/ui/reveal-observer';
import { getSettings } from '@/lib/content';

/** Only to make image paths absolute during a local build. */
const FALLBACK_ORIGIN = 'http://localhost:3000';

export const viewport: Viewport = {
  themeColor: '#000000',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export function generateMetadata(): Metadata {
  const settings = getSettings();
  const origin =
    settings.siteUrl && /^https?:\/\//i.test(settings.siteUrl)
      ? settings.siteUrl.replace(/\/$/, '')
      : FALLBACK_ORIGIN;

  return {
    metadataBase: new URL(origin),
    title: settings.seoTitle,
    description: settings.seoDescription,
    applicationName: settings.siteName,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      siteName: settings.siteName,
      title: settings.seoTitle,
      description: settings.seoDescription,
      url: '/',
      images: settings.ogImage ? [{ url: settings.ogImage, alt: settings.siteName }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.seoTitle,
      description: settings.seoDescription,
      images: settings.ogImage ? [settings.ogImage] : undefined,
    },
    robots: { index: true, follow: true },
    icons: settings.favicon ? { icon: [{ url: settings.favicon }] } : undefined,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();

  return (
    <html lang="en" dir="ltr">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-pill focus:bg-banana focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-banana-ink"
        >
          Skip to content
        </a>

        <style
          // Design tokens are CMS values. Emitted as custom properties so a
          // colour or radius change in the CMS takes effect everywhere at once.
          dangerouslySetInnerHTML={{
            __html: `:root{--accent:${settings.design.accent};--accent-bright:${settings.design.accentBright};--accent-deep:${settings.design.accentDeep};--on-accent:${settings.design.onAccent};--radius-card:${settings.design.radiusCard};--radius-panel:${settings.design.radiusPanel};--radius-pill:${settings.design.radiusButton};}`,
          }}
        />

        <div id="main">{children}</div>

        <RevealObserver />

        <Script id="org-schema" type="application/ld+json" strategy="afterInteractive">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ProfessionalService',
            name: settings.siteName,
            description: settings.seoDescription,
            url: settings.siteUrl || undefined,
            areaServed: 'Worldwide',
            knowsAbout: ['AI video advertising', 'UGC advertising', 'Product video'],
          })}
        </Script>
      </body>
    </html>
  );
}
