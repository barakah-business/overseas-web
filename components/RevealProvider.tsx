'use client';

import { useEffect, type ReactNode } from 'react';
import { preloaderIsDone, prefersReducedMotion } from '@/lib/utils';

/**
 * Reveal engine (IntersectionObserver, rootMargin 0 0 -12% 0).
 * Batches entries per frame and staggers them ~0.1s. Nothing starts
 * before `preloader-done` (unless the preloader is disabled/skipped).
 */
export default function RevealProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!els.length) return;

    if (prefersReducedMotion()) {
      els.forEach((el) => el.classList.add('ax-in'));
      return;
    }

    let observer: IntersectionObserver | null = null;
    const init = () => {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((e) => e.isIntersecting);
          // Stagger the batch that crossed in the same frame.
          visible.forEach((entry, i) => {
            const el = entry.target as HTMLElement;
            el.style.transitionDelay = `${Math.min(i, 6) * 100}ms`;
            el.classList.add('ax-in');
            observer?.unobserve(el);
          });
        },
        { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
      );
      els.forEach((el) => observer?.observe(el));
    };

    if (preloaderIsDone()) init();
    else window.addEventListener('preloader-done', init, { once: true });

    return () => {
      window.removeEventListener('preloader-done', init);
      observer?.disconnect();
    };
  }, []);

  return <>{children}</>;
}
