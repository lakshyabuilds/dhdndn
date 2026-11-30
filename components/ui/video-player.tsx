'use client';

/**
 * The single video component.
 *
 * Handles all three source shapes the CMS can produce:
 *   1. an uploaded file (.mp4 / .webm) → native <video> with controls
 *   2. a YouTube URL → embed on demand, never on first paint
 *   3. nothing → the caller is expected not to render a Play button
 *
 * Behaviour that matters on a phone:
 *   - no iframe or video fetch until the visitor taps
 *   - playsInline so iOS does not hijack into fullscreen
 *   - aspect ratio comes from the CMS, so a 9:16 ad is never letterboxed
 *     into a 16:9 box or stretched
 *   - Escape, backdrop click and an explicit Close all dismiss it
 *   - body scroll is locked while open and restored on close
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Play, Volume2, VolumeX, X } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { ASPECT_RATIO, parseVideoSource } from '@/lib/video';

export type { VideoSource } from '@/lib/video';

export function VideoPlayer({
  videoUrl,
  poster,
  title,
  aspect = '9:16',
  duration,
  className = '',
}: {
  videoUrl?: string | null;
  poster?: string | null;
  title: string;
  aspect?: string;
  duration?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(true);
  const closeRef = useRef<HTMLButtonElement>(null);
  const source = parseVideoSource(videoUrl);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  /* Nothing to play: render the still only. Never a dead Play button. */
  if (source.kind === 'none') {
    return (
      <div className={`relative overflow-hidden rounded-card bg-base-raised ${className}`} style={{ aspectRatio: ASPECT_RATIO[aspect] ?? '9 / 16' }}>
        <SmartImage src={poster} alt={title} className="absolute inset-0 h-full w-full" imgClassName="object-cover" sizes="(max-width: 640px) 85vw, 380px" />
        {duration ? (
          <span className="absolute bottom-3 right-3 rounded-pill bg-black/70 px-2 py-0.5 text-[0.625rem] text-white backdrop-blur-sm">
            {duration}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`group relative block w-full overflow-hidden rounded-card bg-base-raised text-left ${className}`}
        style={{ aspectRatio: ASPECT_RATIO[aspect] ?? '9 / 16' }}
        aria-label={`Play ${title}`}
      >
        <SmartImage
          src={poster}
          alt={title}
          className="absolute inset-0 h-full w-full"
          imgClassName="object-cover transition-transform duration-700 ease-glide group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 85vw, 380px"
        />

        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex items-center gap-2 rounded-pill bg-white px-4 py-2.5 text-[0.8125rem] font-semibold text-black shadow-lg transition-transform duration-300 group-active:scale-95">
            <Play className="h-3.5 w-3.5 fill-current" />
            Play
          </span>
        </span>

        {duration ? (
          <span className="absolute bottom-3 right-3 rounded-pill bg-black/70 px-2 py-0.5 text-[0.625rem] text-white backdrop-blur-sm">
            {duration}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={close}
        >
          <div
            className="relative w-full max-w-md"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="truncate pr-2 text-[0.8125rem] text-white/80">{title}</p>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close video"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {source.kind === 'file' ? (
              <video
                className="mx-auto max-h-[78svh] w-full rounded-2xl bg-black"
                style={{ aspectRatio: ASPECT_RATIO[aspect] ?? '9 / 16' }}
                src={source.src}
                poster={poster ?? undefined}
                controls
                autoPlay
                playsInline
                preload="metadata"
              />
            ) : (
              <div className="relative">
                <iframe
                  className="mx-auto w-full rounded-2xl bg-black"
                  style={{ aspectRatio: ASPECT_RATIO[aspect] ?? '9 / 16', maxHeight: '78svh' }}
                  src={`https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />

                <div className="mt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMuted((value) => !value)}
                    className="flex items-center gap-1.5 rounded-pill bg-white/10 px-3 py-1.5 text-[0.6875rem] text-white/80"
                  >
                    {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                    {muted ? 'Sound on' : 'Sound off'}
                  </button>
                  <a
                    href={source.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-pill bg-white/10 px-3 py-1.5 text-[0.6875rem] text-white/80"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Open
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Kept for the workflow panel, which needs an ambient video with a sound toggle. */
export function AmbientVideo({
  src,
  poster,
  soundLabel = 'Sound on',
  className = '',
}: {
  src?: string | null;
  poster?: string | null;
  soundLabel?: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const source = parseVideoSource(src);

  if (source.kind === 'none') {
    return (
      <div className={`relative aspect-video w-full overflow-hidden rounded-card bg-base-raised ${className}`}>
        <SmartImage src={poster} alt="Process footage" className="absolute inset-0 h-full w-full" imgClassName="object-cover" sizes="100vw" />
      </div>
    );
  }

  return (
    <div className={`relative aspect-video w-full overflow-hidden rounded-card bg-black ${className}`}>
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

