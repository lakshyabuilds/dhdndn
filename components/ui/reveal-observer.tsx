'use client';

import { useEffect } from 'react';

/**
 * A single page-wide IntersectionObserver for scroll reveals.
 *
 * Server components simply add `data-reveal` to an element; this component
 * upgrades every match to a reveal with one observer. No animation library,
 * no per-component JS, and it degrades to "always visible" without JavaScript
 * because the base CSS opacity is only applied via `[data-reveal]` and the
 * fallback below removes the animation when the observer is unavailable.
 */
export function RevealObserver() {
  useEffect(() => {
    const selector = '[data-reveal]';
    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.setAttribute('data-reveal', 'in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const element = entry.target as HTMLElement;
            const delay = element.dataset.revealDelay;
            if (delay) {
              window.setTimeout(() => element.setAttribute('data-reveal', 'in'), Number(delay));
            } else {
              element.setAttribute('data-reveal', 'in');
            }
            observer.unobserve(element);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );

    elements.forEach((element) => {
      if (element.getAttribute('data-reveal') === 'in') return;
      observer.observe(element);
    });

    // Any element rendered later (e.g. a filtered gallery card) can request a
    // scan by dispatching this event.
    const rescan = () => {
      document.querySelectorAll<HTMLElement>(selector).forEach((element) => {
        if (element.getAttribute('data-reveal') === 'in') return;
        observer.observe(element);
      });
    };
    document.addEventListener('techiral:reveal-scan', rescan);

    return () => {
      observer.disconnect();
      document.removeEventListener('techiral:reveal-scan', rescan);
    };
  }, []);

  return null;
}
