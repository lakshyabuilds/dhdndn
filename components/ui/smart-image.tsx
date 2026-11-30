'use client';

import { useEffect, useState } from 'react';

/**
 * The one image component.
 *
 * A plain <img> with a reset on source change, an object-position driven by
 * CMS focal-point fields, and a grey block while loading so the layout does not
 * shift. Intrinsic dimensions are always set, which is what keeps a heavy page
 * stable on a phone.
 */
export function SmartImage({
  src,
  srcMobile,
  alt,
  className = '',
  imgClassName = '',
  focusX = 50,
  focusY = 50,
  priority = false,
  sizes,
  fallback,
  onError,
}: {
  src?: string | null;
  srcMobile?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  focusX?: number;
  focusY?: number;
  priority?: boolean;
  sizes?: string;
  fallback?: React.ReactNode;
  onError?: () => void;
}) {
  const clean = typeof src === 'string' ? src.trim() : '';
  const cleanMobile = typeof srcMobile === 'string' ? srcMobile.trim() : '';
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [clean, cleanMobile]);

  if (!clean && !cleanMobile) {
    return (
      <div className={`relative h-full w-full ${className}`} aria-hidden={!alt}>
        {fallback ?? (
          <div className="flex h-full w-full items-center justify-center bg-base-raised">
            <span className="text-[0.625rem] tracking-wide text-text-dim">No image</span>
          </div>
        )}
      </div>
    );
  }

  if (failed && fallback) {
    return <div className={`relative h-full w-full ${className}`}>{fallback}</div>;
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded && !priority ? <span className="absolute inset-0 bg-base-raised" aria-hidden /> : null}
      <picture>
        {cleanMobile ? <source media="(max-width: 640px)" srcSet={cleanMobile} /> : null}
        <img
          src={clean || cleanMobile}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          sizes={sizes}
          onError={() => {
            setFailed(true);
            onError?.();
          }}
          onLoad={() => setLoaded(true)}
          className={`h-full w-full ${imgClassName}`}
          style={{ objectPosition: `${focusX}% ${focusY}%` }}
        />
      </picture>
    </div>
  );
}
