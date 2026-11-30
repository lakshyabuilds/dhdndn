import { SectionHeading } from '@/components/sections/section-heading';
import { SmartImage } from '@/components/ui/smart-image';
import { VideoPlayer } from '@/components/video/video-player';
import { parseYouTubeId } from '@/lib/youtube';
import type { Showreel as ShowreelContent, SiteSettings } from '@/lib/types';

/**
 * Showreel.
 *
 * One large player. If a video is configured it is the real thing, played on
 * click — never a generated still standing in for footage that does not exist.
 * If only a still exists the section says so plainly.
 */
export function Showreel({
  content,
  settings,
}: {
  content: ShowreelContent;
  settings: SiteSettings;
}) {
  const videoUrl = content.videoUrl || settings.showreelUrl;
  const hasVideo = Boolean(parseYouTubeId(videoUrl));
  const thumbnail = content.thumbnail || settings.showreelThumbnail;

  if (!hasVideo && !thumbnail) return null;

  return (
    <section id="showreel" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Showreel'}
          heading={content.heading || 'The reel.'}
          description={content.description}
        />

        <div data-reveal>
          {hasVideo ? (
            <VideoPlayer
              videoUrl={videoUrl}
              thumbnail={thumbnail}
              title={content.heading || `${settings.brandName} showreel`}
              aspectRatio="16:9"
              thumbQuality="maxres"
              caption={content.caption || 'Studio showreel'}
              badge="Showreel"
              priorityPoster
              className="shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]"
            />
          ) : (
            <div className="media-frame grain relative aspect-video w-full shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
              <SmartImage
                src={thumbnail}
                srcMobile={content.thumbnailMobile || undefined}
                alt={content.heading || 'Studio showreel'}
                className="absolute inset-0 h-full w-full"
                imgClassName="object-cover"
                priority
                sizes="(max-width: 640px) 100vw, 1200px"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/25 to-ink-950/10" />
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-8">
                <p className="max-w-sm text-sm leading-relaxed text-bone/75">
                  The studio reel lands here the moment it is published. Until then, the work above
                  is the reel.
                </p>
                <a href="#work" className="btn-ghost btn-sm">
                  Watch the work
                </a>
              </div>
            </div>
          )}
        </div>

        {content.meta.length > 0 ? (
          <dl className="mt-6 flex flex-wrap justify-center gap-x-10 gap-y-4">
            {content.meta.map((item) => (
              <div key={`${item.label}-${item.value}`} className="text-center">
                <dt className="text-[0.6875rem] text-bone-muted/60">{item.label}</dt>
                <dd className="mt-1 text-sm text-bone-dim">{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
}
