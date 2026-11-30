'use client';

import { useCallback, useEffect, useRef } from 'react';
import { X } from 'lucide-react';

import { ratioCss } from '@/lib/media';
import { parseVideoSource } from '@/lib/video';
import type { PortfolioItem } from '@/lib/types';

/**
 * The project player.
 *
 * Built around three rules from the brief:
 *   1. the video keeps its own ratio — the dialog sizes to `videoRatio`, so a
 *      9:16 ad is a tall narrow frame and a 16:9 film is wide; nothing is
 *      letterboxed into a fixed box or stretched
 *   2. the frame is clamped against the viewport so a vertical ad still fits
 *      on a laptop without the controls falling off screen
 *   3. no autoplaying audio. Video starts muted; the visitor unmutes.
 *
 * Focus is trapped inside while open and returned to the trigger on close.
 * Scroll lock stores the exact scroll offset so closing does not jump.
 */
export function VideoModal({
  item,
  onClose,
}: {
  item: PortfolioItem;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const source = parseVideoSource(item.videoUrl);
  /* The caller only mounts this when a source exists, but TypeScript cannot
     know that, and rendering an empty embed would be a bug. */
  if (source.kind === 'none') return null;
  const ratio = ratioCss(item.videoRatio);

  const trap = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;

    const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), video[controls], input, [tabindex]:not([tabindex="-1"])'
    );
    if (!nodes || nodes.length === 0) return;

    const first = nodes[0];
    const last = nodes[nodes.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }, [onClose]);

  useEffect(() => {
    restoreRef.current = document.activeElement as HTMLElement | null;

    const scrollY = window.scrollY;
    const body = document.body;
    const previous = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
    };

    /* Position-fixed lock keeps the page from jumping on iOS, and restore puts
       the visitor back exactly where they tapped. */
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';

    document.addEventListener('keydown', trap);
    closeRef.current?.focus();

    return () => {
      body.style.overflow = previous.overflow;
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.width = previous.width;
      window.scrollTo(0, scrollY);
      document.removeEventListener('keydown', trap);
      restoreRef.current?.focus?.();
    };
  }, [trap]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="flex max-h-full w-full flex-col items-center"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex w-full max-w-[min(100%,72rem)] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[0.875rem] font-semibold text-white">{item.title}</p>
            {item.client ? (
              <p className="truncate text-[0.6875rem] text-white/50">{item.client}</p>
            ) : null}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close video"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {source.kind === 'file' ? (
          <video
            className="mx-auto max-h-[78svh] w-auto max-w-full rounded-xl bg-black"
            style={{ aspectRatio: ratio }}
            src={source.src}
            poster={item.thumbnail || undefined}
            controls
            autoPlay
            muted
            playsInline
            preload="metadata"
          />
        ) : (
          <iframe
            className="mx-auto max-h-[78svh] w-full rounded-xl bg-black"
            style={{ aspectRatio: ratio, maxWidth: ratio === '9 / 16' ? '24rem' : '100%' }}
            src={`https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1`}
            title={item.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        )}

        <p className="mt-3 text-center text-[0.6875rem] text-white/35">
          Audio starts muted · press Esc or tap outside to close
        </p>
      </div>
    </div>
  );
}
