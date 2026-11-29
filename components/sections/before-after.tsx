'use client';

import { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import { VideoPlayer } from '@/components/video/video-player';
import { aspectClass } from '@/components/ui/aspect';
import type { BeforeAfter as BeforeAfterItem, BeforeAfterSection } from '@/lib/types';

/**
 * Before / after.
 *
 * A draggable comparison for image pairs, and a side-by-side comparison when
 * the finished asset is a video. The section hides itself entirely when no
 * comparison has been added in the CMS.
 */
export function BeforeAfter({
  index,
  content,
  items,
}: {
  index: string;
  content: BeforeAfterSection;
  items: BeforeAfterItem[];
}) {
  if (items.length === 0) return null;

  return (
    <section id="before-after" className="section">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Before and After'}
          heading={content.heading || 'Before and after'}
          description={content.description}
        />

        <div className="space-y-12 sm:space-y-16">
          {items.map((item, index) => (
            <Comparison
              key={`${item.label}-${index}`}
              item={item}
              index={index}
              labels={{
                original: content.originalLabel,
                final: content.finalLabel,
                originalCaption: content.originalCaption,
                finalCaption: content.finalCaption,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Comparison({
  item,
  index,
  labels,
}: {
  item: BeforeAfterItem;
  index: number;
  labels: {
    original: string;
    final: string;
    originalCaption: string;
    finalCaption: string;
  };
}) {
  const isVideoFinal = Boolean(item.videoUrl || item.thumbnail);

  return (
    <article data-reveal data-reveal-delay={Math.min(index * 80, 240)}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h3 className="display-sm text-bone">
          {item.label || `Comparison ${String(index + 1).padStart(2, '0')}`}
        </h3>
        {item.aspectRatio ? (
          <span className="tabular text-[0.625rem] uppercase tracking-wider2 text-bone-muted/70">
            {item.aspectRatio}
          </span>
        ) : null}
      </div>

      {isVideoFinal ? (
        /* Video comparison: original still + finished commercial, side by side */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          <figure>
            <div className={`media-frame grain ${aspectClass(item.aspectRatio)}`}>
              <SmartImage
                src={item.image}
                alt={item.imageAlt}
                className="absolute inset-0 h-full w-full"
                sizes="(max-width: 640px) 100vw, 50vw"
              />
            </div>
            <figcaption className="mt-2.5 flex items-center justify-between gap-3 text-[0.625rem] uppercase tracking-wider2">
              <span className="text-bone-muted">{labels.original}</span>
              {labels.originalCaption ? (
                <span className="text-bone-muted/50">{labels.originalCaption}</span>
              ) : null}
            </figcaption>
          </figure>

          <figure>
            <VideoPlayer
              videoUrl={item.videoUrl}
              thumbnail={item.thumbnail}
              title={item.label || 'Finished commercial'}
              aspectRatio={item.aspectRatio}
              caption={labels.finalCaption}
            />
            <figcaption className="mt-2.5 flex items-center justify-between gap-3 text-[0.625rem] uppercase tracking-wider2">
              <span className="text-bone">{labels.final}</span>
              {labels.finalCaption ? (
                <span className="text-bone-muted/50">{labels.finalCaption}</span>
              ) : null}
            </figcaption>
          </figure>
        </div>
      ) : (
        /* Image comparison: draggable reveal */
        <ImageComparator
          before={item.image}
          beforeAlt={item.imageAlt}
          after={item.thumbnail || item.image}
          afterAlt={item.label || 'Finished commercial'}
          aspectRatio={item.aspectRatio}
          labels={labels}
        />
      )}

      {item.description ? (
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-bone-muted">{item.description}</p>
      ) : null}
    </article>
  );
}

function ImageComparator({
  before,
  beforeAlt,
  after,
  afterAlt,
  aspectRatio,
  labels,
}: {
  before: string;
  beforeAlt: string;
  after: string;
  afterAlt: string;
  aspectRatio: string;
  labels: { original: string; final: string };
}) {
  const [position, setPosition] = useState(50);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const node = frameRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, next)));
  }, []);

  return (
    <div>
      <div
        ref={frameRef}
        className={`media-frame grain relative touch-none select-none ${aspectClass(aspectRatio)}`}
        onPointerDown={(event) => {
          dragging.current = true;
          (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
          updateFromClientX(event.clientX);
        }}
        onPointerMove={(event) => {
          if (!dragging.current) return;
          updateFromClientX(event.clientX);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
      >
        {/* After (finished) sits underneath and is fully visible right of the handle */}
        <SmartImage
          src={after}
          alt={afterAlt}
          className="absolute inset-0 h-full w-full"
          sizes="100vw"
        />

        {/* Before (original) is clipped to the handle position */}
        <div
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${position}%` }}
        >
          <div className="relative h-full w-[100vw] max-w-none" style={{ width: `${100 / (position / 100 || 1)}%` }}>
            <SmartImage
              src={before}
              alt={beforeAlt}
              className="absolute inset-0 h-full w-full"
              sizes="100vw"
            />
          </div>
        </div>

        {/* Handle */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-px bg-bone/80"
          style={{ left: `${position}%` }}
        >
          <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-bone/70 bg-ink-950/70 backdrop-blur-sm">
            <MoveHorizontal className="h-4 w-4 text-bone" />
          </span>
        </div>

        <span className="absolute left-3 top-3 z-10 rounded-full border border-bone/20 bg-ink-950/60 px-2.5 py-1 text-[0.625rem] uppercase tracking-wider2 text-bone/85 backdrop-blur-sm">
          {labels.original}
        </span>
        <span className="absolute right-3 top-3 z-10 rounded-full border border-bone/20 bg-ink-950/60 px-2.5 py-1 text-[0.625rem] uppercase tracking-wider2 text-bone/85 backdrop-blur-sm">
          {labels.final}
        </span>
      </div>

      {/* Accessible slider alternative */}
      <label className="mt-3 flex items-center gap-3 text-[0.625rem] uppercase tracking-wider2 text-bone-muted">
        Reveal
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(position)}
          onChange={(event) => setPosition(Number(event.target.value))}
          className="h-1 w-full max-w-[16rem] cursor-pointer appearance-none rounded-full bg-bone/20 accent-bone"
          aria-label="Reveal the original image"
        />
      </label>
    </div>
  );
}
