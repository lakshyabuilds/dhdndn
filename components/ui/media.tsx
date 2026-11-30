'use client';

import { useState } from 'react';
import { ImageOff, Play } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { isPortrait, mediaStyle, ratioCss } from '@/lib/media';

/**
 * MediaBox — the one container every image and video poster uses.
 *
 * Geometry comes from the CMS ratio. Portrait ratios are capped in height and
 * switch to `contain` over a blurred backdrop, so a 9:16 creative reads as a
 * vertical ad without becoming a two-screen column or being cropped.
 *
 * With no image it renders a structurally correct placeholder — a 16:9 slot
 * still looks like a designed 16:9 component, not a black rectangle.
 */
export function MediaBox({
  src,
  alt,
  ratio = '16:9',
  fit = 'cover',
  focusX = 50,
  focusY = 50,
  cap = true,
  priority = false,
  sizes = '(max-width: 768px) 85vw, 33vw',
  className = '',
  pendingLabel = 'Media pending',
  children,
}: {
  src?: string | null;
  alt: string;
  /** Raw CMS value, e.g. "9:16". Unknown values fall back to 16:9. */
  ratio?: string;
  fit?: 'cover' | 'contain';
  focusX?: number;
  focusY?: number;
  /** Cap portrait heights so a 9:16 creative stays a card. Default on. */
  cap?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
  pendingLabel?: string;
  children?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const clean = typeof src === 'string' ? src.trim() : '';
  const capped = cap && isPortrait(ratio);
  /* A capped portrait must contain, never crop — the whole composition is the
     point of a vertical creative. */
  const effectiveFit = capped ? 'contain' : fit;

  return (
    <div
      className={`media-box media-fit-${effectiveFit} ${capped ? 'media-capped' : ''} ${className}`}
      style={mediaStyle(ratio)}
    >
      {!clean || failed ? (
        <div className="media-pending absolute inset-0">
          <ImageOff className="h-5 w-5 text-white/20" aria-hidden />
          <span className="media-pending-label">{pendingLabel}</span>
          {ratio !== 'auto' ? (
            <span className="text-[0.5625rem] text-white/20">{ratio}</span>
          ) : null}
        </div>
      ) : (
        <>
          {/* When contained, a blurred copy fills the letterbox so the area
              reads as designed rather than empty. Decorative only. */}
          {capped ? (
            <div className="media-backdrop" aria-hidden>
              <img src={clean} alt="" loading="lazy" decoding="async" />
            </div>
          ) : null}

          <SmartImage
            src={clean}
            alt={alt}
            focusX={focusX}
            focusY={focusY}
            priority={priority}
            sizes={sizes}
            className="absolute inset-0 h-full w-full"
            imgClassName={effectiveFit === 'contain' ? 'object-contain' : 'object-cover'}
            onError={() => setFailed(true)}
          />
        </>
      )}

      {children}
    </div>
  );
}

/**
 * PlayBadge — the affordance on a playable project.
 *
 * Rendered only when there is a real source. A pending project shows a
 * "Film pending" tag instead, never a button that opens nothing.
 */
export function PlayBadge({
  onClick,
  label = 'Play',
  tone = 'light',
}: {
  onClick?: () => void;
  label?: string;
  tone?: 'light' | 'banana';
}) {
  const base =
    'flex items-center gap-2 rounded-pill px-4 py-2.5 text-[0.8125rem] font-semibold shadow-lg transition-transform duration-300 active:scale-95';

  const skin =
    tone === 'banana'
      ? 'bg-banana text-banana-ink'
      : 'bg-white text-black';

  if (!onClick) {
    return (
      <span className={`${base} ${skin}`}>
        <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
        {label}
      </span>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`${base} ${skin}`} aria-label={label}>
      <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
      {label}
    </button>
  );
}

/** A ratio chip, used in the pending state and on the case study. */
export function RatioTag({ ratio }: { ratio: string }) {
  if (ratio === 'auto') return null;
  return (
    <span className="rounded-pill bg-black/70 px-2 py-0.5 text-[0.625rem] font-medium text-white/70 backdrop-blur-sm">
      {ratio.replace(':', '∶')}
    </span>
  );
}

export { ratioCss };
