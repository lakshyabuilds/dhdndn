'use client';

/**
 * Ambient process video.
 *
 * The workflow section's film: muted by default, looping, with a real sound
 * toggle. Kept separate from the project player (video-modal.tsx) because the
 * two have different jobs — this one is a background loop that should never
 * take over the screen, the other is a focused viewing experience.
 *
 * `ratio` comes from the CMS so a vertical process film is not squeezed into
 * a 16:9 frame.
 */

import { useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { ASPECT_RATIO, parseVideoSource } from '@/lib/video';

export type { VideoSource } from '@/lib/video';

/** Kept for the workflow panel, which needs an ambient video with a sound toggle. */
export function AmbientVideo({
  src,
  poster,
  soundLabel = 'Sound on',
  className = '',
  ratio = '16:9',
}: {
  src?: string | null;
  poster?: string | null;
  soundLabel?: string;
  className?: string;
  ratio?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const source = parseVideoSource(src);

  if (source.kind === 'none') {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-card bg-base-raised ${className}`}
        style={{ aspectRatio: ASPECT_RATIO[ratio] ?? '16 / 9' }}
      >
        <SmartImage src={poster} alt="Process footage" className="absolute inset-0 h-full w-full" imgClassName="object-cover" sizes="100vw" />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-card bg-black ${className}`}
      style={{ aspectRatio: ASPECT_RATIO[ratio] ?? '16 / 9' }}
    >
      {source.kind === 'file' ? (
        <video
          ref={ref}
          className="h-full w-full object-cover"
          src={source.src}
          poster={poster ?? undefined}
          muted={muted}
          loop
          playsInline
          controls
          preload="metadata"
        />
      ) : (
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${source.id}?playsinline=1&rel=0&modestbranding=1`}
          title="Process footage"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      )}

      {source.kind === 'file' ? (
        <button
          type="button"
          onClick={() => {
            setMuted((value) => {
              const next = !value;
              if (ref.current) ref.current.muted = next;
              return next;
            });
          }}
          className="absolute right-3 top-3 flex items-center gap-1.5 rounded-pill bg-black/70 px-3 py-1.5 text-[0.6875rem] font-medium text-white backdrop-blur-sm"
        >
          {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
          {soundLabel}
        </button>
      ) : null}
    </div>
  );
}

