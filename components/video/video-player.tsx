'use client';

/**
 * The one video component used everywhere on the site.
 *
 * Behaviour:
 *  1. Renders the CMS thumbnail (or the derived YouTube still) as a plain <img>.
 *  2. Renders NO iframe until the visitor presses Play — the homepage never
 *     loads a dozen YouTube players on first paint.
 *  3. Uses youtube-nocookie.com (privacy-enhanced) with playsinline for mobile.
 *  4. Exposes a native fullscreen control that also works on iOS Safari.
 *  5. Falls back to a wired thumbnail link if the player cannot be embedded
 *     (private video, region block, owner disabling embeds).
 */

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Maximize2, Play, Volume2, VolumeX, ExternalLink, RotateCcw } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { aspectClass, aspectLabel } from '@/components/ui/aspect';
import {
  parseYouTubeId,
  resolveThumbnail,
  youTubeEmbedUrl,
  youTubeWatchUrl,
  type YouTubeThumbQuality,
} from '@/lib/youtube';

type VideoPlayerProps = {
  videoUrl?: string | null;
  /** CMS-uploaded thumbnail. Falls back to the YouTube still. */
  thumbnail?: string | null;
  title: string;
  aspectRatio?: string | null;
  /** Only the showreel should use maxres — cards stay on a cheaper still. */
  thumbQuality?: YouTubeThumbQuality;
  className?: string;
  /** Poster overlay controls: show a caption bar under the play button. */
  caption?: string;
  /** Small label in the corner, e.g. the project category. */
  badge?: string;
  /** Autoplay muted once the visitor has pressed play (hero preview only). */
  muted?: boolean;
  loop?: boolean;
  /** Start the embed with controls hidden until hover/tap. */
  priorityPoster?: boolean;
  onPlay?: () => void;
  /** Shown when no usable video URL is configured. */
  emptyLabel?: string;
};

export function VideoPlayer({
  videoUrl,
  thumbnail,
  title,
  aspectRatio = '16:9',
  thumbQuality = 'hq',
  className = '',
  caption,
  badge,
  muted = false,
  loop = false,
  priorityPoster = false,
  onPlay,
  emptyLabel,
}: VideoPlayerProps) {
  const [active, setActive] = useState(false);
  const [mutedState, setMutedState] = useState(muted);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const videoId = parseYouTubeId(videoUrl);
  const poster = resolveThumbnail({
    uploaded: thumbnail,
    videoUrl,
    quality: thumbQuality,
  });
  const watchUrl = youTubeWatchUrl(videoUrl);
  const embedUrl = videoId
    ? youTubeEmbedUrl(videoUrl, { autoplay: true, muted: mutedState, loop })
    : null;

  // A poster that 404s (e.g. maxres missing on an unlisted video) steps down
  // to the guaranteed hqdefault still before giving up.
  const posterCandidates = [
    thumbnail?.trim() ? thumbnail.trim() : null,
    videoId ? `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg` : null,
    videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null,
  ].filter(Boolean) as string[];
  const [posterIndex, setPosterIndex] = useState(0);
  const posterSrc = posterCandidates[posterIndex] ?? poster;

  useEffect(() => {
    setActive(false);
    setThumbnailFailed(false);
    setPosterIndex(0);
  }, [videoUrl]);

  const requestFullscreen = useCallback(async () => {
    const node = frameRef.current;
    if (!node) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (node.requestFullscreen) {
        await node.requestFullscreen({ navigationUI: 'hide' });
      } else {
        // iOS Safari < 16.4 fallback: make the player fill the viewport.
        node.classList.add('is-pseudo-fullscreen');
      }
    } catch {
      // Fullscreen can be blocked by the browser; the player stays inline.
    }
  }, []);

  if (!videoId) {
    return (
      <div
        className={`media-frame grain ${aspectClass(aspectRatio)} ${className}`}
        aria-label={title}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <span className="eyebrow">{aspectLabel(aspectRatio) || 'Video'}</span>
          <span className="max-w-xs text-sm text-bone-muted">
            {emptyLabel || 'Video coming soon.'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={frameRef}
      id={id}
      className={`media-frame group grain ${aspectClass(aspectRatio)} ${className}`}
      data-state={active ? 'playing' : 'idle'}
    >
      {!active ? (
        <button
          type="button"
          onClick={() => {
            setActive(true);
            onPlay?.();
          }}
          className="absolute inset-0 z-20 flex h-full w-full items-center justify-center text-left"
          aria-label={`Play ${title}`}
        >
          {posterSrc && !thumbnailFailed ? (
            <SmartImage
              src={posterSrc}
              alt={`${title} — preview frame`}
              className="absolute inset-0"
              priority={priorityPoster}
              sizes="(max-width: 768px) 100vw, 70vw"
              onError={() => {
                if (posterIndex < posterCandidates.length - 1) {
                  setPosterIndex((index) => index + 1);
                } else {
                  setThumbnailFailed(true);
                }
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-ink-750 via-ink-850 to-ink-950" />
          )}

          {/* Cinematic scrim so the play control always reads */}
          <span className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-ink-950/30" />

          <span className="relative z-10 flex flex-col items-center gap-4 px-5 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[color:var(--accent-rule)] bg-ink-950/40 text-banana backdrop-blur-[2px] transition-all duration-500 ease-editorial group-hover:scale-105 group-hover:border-banana group-hover:bg-banana group-hover:text-ink sm:h-20 sm:w-20">
              <Play className="ml-1 h-6 w-6 fill-current sm:h-7 sm:w-7" strokeWidth={0} />
            </span>
            <span className="max-w-md">
              <span className="block text-sm font-medium text-bone/90">{title}</span>
              {caption ? (
                <span className="mt-1 block text-xs text-bone-muted">{caption}</span>
              ) : null}
            </span>
          </span>

          {badge ? (
            <span className="absolute left-3 top-3 z-10 rounded-full border border-bone/20 bg-ink-950/55 px-2.5 py-1 text-[0.625rem] font-medium uppercase tracking-wider2 text-bone/80 backdrop-blur-sm sm:left-4 sm:top-4">
              {badge}
            </span>
          ) : null}

          {aspectRatio ? (
            <span className="absolute bottom-3 right-3 z-10 tabular text-[0.625rem] uppercase tracking-wider2 text-bone/55 sm:bottom-4 sm:right-4">
              {aspectRatio}
            </span>
          ) : null}
        </button>
      ) : (
        <>
          <iframe
            src={embedUrl ?? undefined}
            title={title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
          />

          {/* Player utility bar — fullscreen + mute + YouTube fallback */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-end gap-2 p-2 sm:p-3">
            <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-bone/15 bg-ink-950/75 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setMutedState((value) => !value)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-bone/75 transition-colors hover:bg-white/10 hover:text-bone"
                aria-label={mutedState ? 'Unmute video' : 'Mute video'}
              >
                {mutedState ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={requestFullscreen}
                className="flex h-8 w-8 items-center justify-center rounded-full text-bone/75 transition-colors hover:bg-white/10 hover:text-bone"
                aria-label="Toggle full screen"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
              {watchUrl ? (
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-bone/75 transition-colors hover:bg-white/10 hover:text-bone"
                  aria-label="Open on YouTube"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : null}
              <button
                type="button"
                onClick={() => setActive(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-bone/75 transition-colors hover:bg-white/10 hover:text-bone"
                aria-label="Close player"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

