'use client';

import { useEffect } from 'react';

/**
 * One page-wide IntersectionObserver for every `data-reveal` element.
 * No animation library, no per-component JS. Scans again when a client
 * component filters the DOM (see the `techiral:scan` event).
 */
export function RevealObserver() {
  useEffect(() => {
    const selector = '[data-reveal]';

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        el.setAttribute('data-reveal', 'in');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const delay = el.dataset.revealDelay;
          if (delay) window.setTimeout(() => el.setAttribute('data-reveal', 'in'), Number(delay));
          else el.setAttribute('data-reveal', 'in');
          observer.unobserve(el);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.06 }
    );

    const scan = () => {
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        if (el.getAttribute('data-reveal') === 'in') return;
        observer.observe(el);
      });
    };

    scan();
    document.addEventListener('techiral:scan', scan);

    return () => {
      observer.disconnect();
      document.removeEventListener('techiral:scan', scan);
    };
  }, []);

  return null;
}
