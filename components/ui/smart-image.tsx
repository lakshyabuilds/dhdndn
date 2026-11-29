'use client';

import { useEffect, useState } from 'react';

/**
 * Image with responsive art direction and a graceful fallback.
 *
 * Static export means no image optimiser at runtime, so the component does the
 * two things that actually matter on mobile data:
 *   1. serve a lighter `srcMobile` file below 640px via <picture>,
 *   2. fade in on arrival and fall back to a graphite placeholder when a path
 *      is empty, broken or 404s.
 *
 * The parent always owns the aspect ratio, so there is never layout shift.
 */

type SmartImageProps = {
  src?: string | null;
  /** Narrower variant for phones (art direction, not just a resize). */
  srcMobile?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Lazy by default; hero content passes priority. */
  priority?: boolean;
  sizes?: string;
  fallback?: React.ReactNode;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
  /** Called when the file fails — lets a parent try the next candidate URL. */
  onError?: () => void;
};

export function SmartImage({
  src,
  srcMobile,
  alt,
  className = '',
  imgClassName = '',
  priority = false,
  sizes,
  fallback,
  referrerPolicy = 'no-referrer',
  onError,
}: SmartImageProps) {
  const cleanSrc = typeof src === 'string' ? src.trim() : '';
  const cleanMobile = typeof srcMobile === 'string' ? srcMobile.trim() : '';
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // A new source (e.g. a re-filtered card) must reset the state.
  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [cleanSrc, cleanMobile]);

  if (!cleanSrc && !cleanMobile) {
    return (
      <div className={`relative h-full w-full ${className}`} aria-hidden={!alt}>
        {fallback ?? <Placeholder />}
      </div>
    );
  }

  const primary = cleanSrc || cleanMobile;

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      {!loaded && <Placeholder />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <picture>
        {cleanMobile && cleanMobile !== primary ? (
          <source media="(max-width: 640px)" srcSet={cleanMobile} />
        ) : null}
        <img
          src={primary}
          alt={alt}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy={referrerPolicy}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setFailed(true);
            onError?.();
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-editorial ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      </picture>
    </div>
  );
}

/** Neutral graphite placeholder — never a stock photo. */
export function Placeholder({ label }: { label?: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-ink-800 via-ink-850 to-ink-900">
      <div className="pointer-events-none select-none px-4 text-center">
        <span className="display text-[clamp(1rem,4vw,1.5rem)] text-bone/10">TECHIRAL</span>
        {label ? (
          <span className="mt-1 block text-[0.625rem] uppercase tracking-wider3 text-bone-muted/50">
            {label}
          </span>
        ) : null}
      </div>
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(90deg,transparent_0,transparent_calc(50%-0.5px),#fff_calc(50%-0.5px),#fff_50%,transparent_50%),linear-gradient(0deg,transparent_0,transparent_calc(50%-0.5px),#fff_calc(50%-0.5px),#fff_50%,transparent_50%)] [background-size:52px_52px]" />
    </div>
  );
}
