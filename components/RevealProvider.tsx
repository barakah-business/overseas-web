'use client';

import { useEffect, type ReactNode } from 'react';
import { preloaderIsDone, prefersReducedMotion } from '@/lib/utils';

/**
 * Reveal engine (IntersectionObserver, rootMargin 0 0 -12% 0).
 * Batches entries per frame and staggers them ~0.1s. Nothing starts
 * before `preloader-done` (unless the preloader is disabled/skipped).
 *
 * Clip-path headings need special handling: IntersectionObserver
 * accounts for clip-path, so an element hidden with
 * `clip-path: inset(0 0 100%)` never intersects and would never
 * reveal. Those are checked manually against the viewport on
 * scroll/resize instead of via IO.
 */
export default function RevealProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!els.length) return;

    if (prefersReducedMotion()) {
      els.forEach((el) => el.classList.add('ax-in'));
      return;
    }

    const clipEls = els.filter((el) => el.dataset.reveal === 'clip');
    const fadeEls = els.filter((el) => el.dataset.reveal !== 'clip');
    let observer: IntersectionObserver | null = null;
    let raf = 0;

    const revealClipInView = () => {
      const limit = window.innerHeight * 0.88;
      clipEls.forEach((el) => {
        if (el.classList.contains('ax-in')) return;
        const r = el.getBoundingClientRect();
        if (r.top < limit && r.bottom > 0) el.classList.add('ax-in');
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(revealClipInView);
    };

    const init = () => {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((e) => e.isIntersecting);
          visible.forEach((entry, i) => {
            const el = entry.target as HTMLElement;
            el.style.transitionDelay = `${Math.min(i, 6) * 100}ms`;
            el.classList.add('ax-in');
            observer?.unobserve(el);
          });
        },
        { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
      );
      fadeEls.forEach((el) => observer?.observe(el));
      revealClipInView();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
    };

    if (preloaderIsDone()) init();
    else window.addEventListener('preloader-done', init, { once: true });

    return () => {
      window.removeEventListener('preloader-done', init);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, []);

  return <>{children}</>;
}
