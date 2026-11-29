'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Two small, useful affordances:
 *   - a hairline progress rail at the very top (scroll position),
 *   - a back-to-top control that only appears once the visitor is deep.
 *
 * Both are rAF-throttled and do not re-render on every pixel.
 */
export function SectionRail() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(value);
      setShowTop(window.scrollY > window.innerHeight * 1.2);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-px origin-left bg-banana/80"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />

      <a
        href="#top"
        aria-label="Back to top"
        className={`fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--rule-strong)] bg-ink-850/85 text-bone/80 backdrop-blur-md transition-all duration-500 ease-editorial hover:bg-ink-750 hover:text-bone sm:bottom-8 sm:right-8 ${
          showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </a>
    </>
  );
}
