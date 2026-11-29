import { getSiteData } from '@/lib/content';
import { youTubeWatchUrl } from '@/lib/youtube';

const FALLBACK_ORIGIN = 'http://localhost:3000';

/**
 * JSON-LD is rendered into the static HTML at build time.
 * Only facts that exist in the CMS are emitted — no invented ratings,
 * addresses or review counts.
 */
export function StructuredData() {
  const { settings, services, faq } = getSiteData();

  const siteUrl =
    settings.siteUrl && /^https?:\/\//i.test(settings.siteUrl)
      ? settings.siteUrl.replace(/\/$/, '')
      : FALLBACK_ORIGIN;

  const sameAs = [
    settings.instagramUrl,
    settings.youtubeUrl,
    ...settings.otherSocialLinks.map((link) => link.url),
  ].filter(Boolean);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: settings.brandName || 'Techiral',
      description: settings.seoDescription || settings.aboutDescription || undefined,
      url: siteUrl,
      logo: settings.logo ? `${siteUrl}${settings.logo}` : `${siteUrl}/icon.svg`,
      ...(sameAs.length > 0 ? { sameAs } : {}),
      ...(settings.emailAddress ? { email: settings.emailAddress } : {}),
      ...(settings.whatsappNumber
        ? { contactPoint: { '@type': 'ContactPoint', telephone: settings.whatsappNumber, contactType: 'sales' } }
        : {}),
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: settings.brandName || 'Techiral',
      publisher: { '@id': `${siteUrl}/#organization` },
      inLanguage: 'en',
    },
    {
      '@type': 'ProfessionalService',
      '@id': `${siteUrl}/#service`,
      name: `${settings.brandName || 'Techiral'} — AI Commercial Production`,
      description:
        settings.seoDescription ||
        'AI commercial production studio producing directed video advertising.',
      url: siteUrl,
      parentOrganization: { '@id': `${siteUrl}/#organization` },
      ...(services.length > 0
        ? {
            hasOfferCatalog: {
              '@type': 'OfferCatalog',
              name: 'Production formats',
              itemListElement: services.map((service) => ({
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', name: service.title, description: service.description },
              })),
            },
          }
        : {}),
    },
  ];

  // FAQPage only when real questions are published.
  if (faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faq`,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  const watch = youTubeWatchUrl(settings.showreelUrl);
  if (watch) {
    graph.push({
      '@type': 'VideoObject',
      name: `${settings.brandName || 'Techiral'} — Showreel`,
      description: settings.seoDescription || 'Studio showreel',
      embedUrl: `https://www.youtube-nocookie.com/embed/${
        watch.split('v=')[1] ?? ''
      }`,
      url: watch,
      thumbnailUrl: settings.showreelThumbnail
        ? `${siteUrl}${settings.showreelThumbnail}`
        : undefined,
    });
  }

  const json = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };

  return (
    <script
      type="application/ld+json"
      // The payload is generated from build-time CMS data, never user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
