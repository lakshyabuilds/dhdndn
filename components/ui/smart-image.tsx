'use client';

import { useEffect, useState } from 'react';

import manifest from '@/lib/image-manifest.json';

/**
 * The one image component.
 *
 * A plain <img> with a reset on source change, an object-position driven by
 * CMS focal-point fields, and a grey block while loading so the layout does not
 * shift.
 *
 * Responsive delivery: `scripts/images.js` writes width-suffixed AVIF and WebP
 * variants beside every source at build time. This component discovers them by
 * convention (`name-400.avif`) and emits a real `<picture>` with an AVIF
 * source, a WebP source and the original as the final fallback. If the variants
 * are absent — first run, no sharp, an image added after a build — the tags
 * simply fall back to the plain file, so nothing ever breaks.
 */

type ManifestEntry = { width: number; height: number; widths: number[] };
const IMAGE_MANIFEST = manifest as Record<string, ManifestEntry>;

/**
 * Build a candidate list from the widths the build actually produced.
 *
 * The manifest exists because guessing by convention shipped broken
 * candidates: a 168px logo advertised a 1200px file that was never written, so
 * the browser could pick a 404. Only real files are offered, and an image with
 * no variants (small logos, icons) falls back to its original.
 */
function candidates(src: string, extension: 'avif' | 'webp'): string {
  const entry = IMAGE_MANIFEST[src];
  if (!entry || entry.widths.length === 0) return '';
  const base = src.replace(/\.(webp|jpe?g|png)$/i, '');
  return entry.widths.map((width) => `${base}-${width}.${extension} ${width}w`).join(', ');
}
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

  const avifSet = cleanMobile ? '' : candidates(clean, 'avif');
  const webpSet = cleanMobile ? '' : candidates(clean, 'webp');
  const canRespond = Boolean(avifSet && webpSet);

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
        {canRespond ? <source type="image/avif" srcSet={avifSet} sizes={sizes} /> : null}
        {canRespond ? <source type="image/webp" srcSet={webpSet} sizes={sizes} /> : null}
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
