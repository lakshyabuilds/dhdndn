import { parseYouTubeId, youTubeWatchUrl } from '@/lib/youtube';
import type { Project, SiteSettings } from '@/lib/types';

/**
 * JSON-LD.
 *
 * Search engines get the same facts a visitor does. Deliberately absent:
 * aggregateRating and Review. The site has no verified review count, and
 * emitting invented stars is both a ranking risk and a lie.
 */
export function StructuredData({
  settings,
  projects,
}: {
  settings: SiteSettings;
  projects: Project[];
}) {
  const siteUrl =
    settings.siteUrl && /^https?:\/\//i.test(settings.siteUrl)
      ? settings.siteUrl.replace(/\/$/, '')
      : 'http://localhost:3000';

  const brand = settings.brandName || 'Techiral';

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: brand,
    url: siteUrl,
    description: settings.seoDescription || settings.tagline,
    image: settings.ogImage || undefined,
    areaServed: 'Worldwide',
    knowsAbout: [
      'AI video advertising',
      'Commercial production',
      'Product films',
      'UGC advertising',
      'Motion design',
    ],
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.founderName ? { founder: { '@type': 'Person', name: settings.founderName } } : {}),
  };

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: brand,
    url: siteUrl,
    description: settings.seoDescription || settings.tagline,
  };

  /* Only projects that actually have a video are described as VideoObject.
     A thumbnail alone is an image, not a video. */
  const videos = projects
    .filter((project) => parseYouTubeId(project.videoUrl))
    .slice(0, 10)
    .map((project) => ({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: project.title,
      description: project.summary || project.brief || project.title,
      thumbnailUrl: project.thumbnail ? `${siteUrl}${project.thumbnail}` : undefined,
      uploadDate: project.year ? `${project.year}-01-01` : undefined,
      contentUrl: youTubeWatchUrl(project.videoUrl) ?? undefined,
      embedUrl: project.videoUrl,
    }));

  const blocks = [organization, website, ...videos];

  return (
    <>
      {blocks.map((block, index) => (
        <script
          key={index}
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}
    </>
  );
}
