'use client';

import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import { isFinePointer, preloaderIsDone, prefersReducedMotion } from '@/lib/utils';

/**
 * Lenis smooth scroll — ENABLED ONLY on fine-pointer desktops ≥1280px.
 * Touch devices and smaller widths keep native scrolling.
 * Starts once the preloader finishes (event: `preloader-done`), and
 * tears down / re-creates when the viewport crosses the 1280px line.
 */
export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const mq = window.matchMedia('(min-width: 1280px)');
    let lenis: Lenis | null = null;
    let rafId = 0;
    let destroyed = false;

    const loop = (time: number) => {
      lenis?.raf(time);
      if (!destroyed) rafId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (lenis || destroyed) return;
      if (!mq.matches || !isFinePointer()) return;
      lenis = new Lenis({ duration: 1.25, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      (window as unknown as { __axLenis?: Lenis }).__axLenis = lenis;
      rafId = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(rafId);
      lenis?.destroy();
      lenis = null;
      delete (window as unknown as { __axLenis?: Lenis }).__axLenis;
    };

    const maybeStart = () => {
      if (preloaderIsDone()) start();
    };

    // Anchor links glide through Lenis when it is active.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a || !lenis) return;
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -72, duration: 1.4 });
    };

    const onBreakpoint = () => {
      if (mq.matches) maybeStart();
      else stop();
    };

    if (preloaderIsDone()) start();
    else window.addEventListener('preloader-done', maybeStart, { once: true });
    document.addEventListener('click', onClick);
    mq.addEventListener('change', onBreakpoint);

    return () => {
      destroyed = true;
      window.removeEventListener('preloader-done', maybeStart);
      document.removeEventListener('click', onClick);
      mq.removeEventListener('change', onBreakpoint);
      stop();
    };
  }, []);

  return <>{children}</>;
}
