import { Film } from 'lucide-react';

import { VideoPlayer } from '@/components/video/video-player';
import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import { parseYouTubeId } from '@/lib/youtube';
import type { Showreel as ShowreelContent, SiteSettings } from '@/lib/types';

/**
 * Showreel — one large, click-to-play player.
 *
 * Three states, all honest:
 *  1. a YouTube URL is set            → poster + click-to-play player,
 *  2. only a thumbnail is uploaded    → the branded still, marked "reel in post",
 *  3. nothing at all                  → the section removes itself.
 *
 * It never invents a video and never autoplays.
 */
export function Showreel({
  index,
  content,
  settings,
}: {
  index: string;
  content: ShowreelContent;
  settings: SiteSettings;
}) {
  const videoUrl = content.videoUrl || settings.showreelUrl;
  const thumbnail = content.thumbnail || settings.showreelThumbnail;
  const hasVideo = Boolean(parseYouTubeId(videoUrl));
  const hasThumbnail = Boolean(thumbnail);

  if (!hasVideo && !hasThumbnail) return null;

  return (
    <section id="showreel" className="section">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Showreel'}
          heading={content.heading || 'The reel.'}
          description={content.description}
          action={
            content.meta.length > 0 ? (
              <dl className="flex flex-wrap gap-x-8 gap-y-3">
                {content.meta.map((item) => (
                  <div key={`${item.label}-${item.value}`}>
                    <dt className="text-[0.5625rem] uppercase tracking-wider3 text-bone-muted/70">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 text-xs text-bone-dim">{item.value}</dd>
                  </div>
                ))}
              </dl>
            ) : undefined
          }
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
            /* Branded still while the reel is being finished. */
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
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-bone/20 bg-ink-950/50 px-3 py-1.5 text-[0.5625rem] font-medium uppercase tracking-wider2 text-bone/80 backdrop-blur-sm">
                    <Film className="h-3 w-3" />
                    Reel in final post
                  </span>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-bone/75">
                    The studio showreel lands here the moment it is published. Until then, the
                    selected work below is the reel.
                  </p>
                </div>
                <a href="#work" className="btn-ghost btn-sm">
                  Watch the work
                </a>
              </div>

              <span className="absolute right-4 top-4 tabular text-[0.625rem] uppercase tracking-wider2 text-bone/45">
                16:9
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
