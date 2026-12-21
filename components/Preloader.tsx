'use client';

import { useEffect, useRef, useState } from 'react';
import { LogoMark } from './Logo';
import { brandConfig } from '@/config/brand';
import { waapi, wait } from '@/lib/motion';
import { markPreloaderDone, prefersReducedMotion } from '@/lib/utils';

const STORAGE_KEY = 'ax-preloader-at';
const DAY_MS = 24 * 60 * 60 * 1000;
const WIPE_EASE = 'cubic-bezier(.65,0,.35,1)';

/**
 * Paper preloader (once per 24h via localStorage timestamp).
 * 1px frame strokes itself, shimmer corner meta, tabular counter tied
 * to real hero-poster/font loading with a configurable minimum, and
 * the blue/teal swoosh mark wiping in as the counter runs. Exit fades
 * the furniture, flies the mark to the header logo, then the two paper
 * panels wipe apart. Dispatches `preloader-done`; entrances wait for it.
 * Reduced motion: simple 0.3s fade. `no-preloader` class, config flag
 * or `?no-preloader` also skip it. <noscript> hides it (layout).
 */
export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelStartRef = useRef<HTMLDivElement>(null);
  const panelEndRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<SVGRectElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const topLogoRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);
  const lockedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const unlock = () => {
      if (!lockedRef.current) return;
      lockedRef.current = false;
      document.documentElement.removeAttribute('data-preloading');
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
    const finish = () => {
      if (cancelled) return;
      unlock();
      try {
        localStorage.setItem(STORAGE_KEY, String(Date.now()));
      } catch {
        /* private mode */
      }
      setDone(true);
      markPreloaderDone();
    };
    const skip = () => {
      setDone(true);
      markPreloaderDone();
    };
    const seenRecently = () => {
      try {
        const at = Number(localStorage.getItem(STORAGE_KEY) ?? 0);
        return at > 0 && Date.now() - at < DAY_MS;
      } catch {
        return false;
      }
    };

    if (
      !brandConfig.features.preloaderEnabled ||
      document.documentElement.classList.contains('no-preloader') ||
      new URLSearchParams(window.location.search).has('no-preloader') ||
      seenRecently()
    ) {
      skip();
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    if (prefersReducedMotion()) {
      waapi(root, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).then(() => {
        if (!cancelled) finish();
      });
      return () => {
        cancelled = true;
      };
    }

    lockedRef.current = true;
    document.documentElement.dataset.preloading = 'true';
    const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarW > 0) document.body.style.paddingRight = `${scrollbarW}px`;

    const run = async () => {
      const alive = () => !cancelled && root.isConnected;
      const metas = Array.from(root.querySelectorAll<HTMLElement>('.ax-pre-meta'));
      const minMs = brandConfig.features.preloaderMinMs;

      // Real asset readiness: fonts + hero poster (same image the hero prioritises).
      let assetsDone = false;
      const assetsPromise = Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        new Promise<void>((resolve) => {
          const img = new window.Image();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = brandConfig.media.heroPoster;
        }),
      ]).then(() => {
        assetsDone = true;
      });
      void assetsPromise;

      // 1 · Frame strokes itself (dashoffset 1 → 0).
      if (frameRef.current) {
        void waapi(frameRef.current, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: 1400,
          easing: WIPE_EASE,
        });
      }
      // 2 · Corner meta fades in with stagger.
      metas.forEach((el, i) => {
        void waapi(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 450 + i * 100 });
      });

      // 3 · Mark fades/scales in; counter runs, gated by real assets + minimum.
      if (logoWrapRef.current) {
        void waapi(
          logoWrapRef.current,
          [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }],
          { duration: 800, delay: 350 },
        );
      }
      await wait(450);
      if (!alive()) return;
      if (taglineRef.current) {
        void waapi(
          taglineRef.current,
          [
            { opacity: 0, letterSpacing: '.2em' },
            { opacity: 0.9, letterSpacing: '.42em' },
          ],
          { duration: 1200 },
        );
      }

      await new Promise<void>((resolve) => {
        const start = performance.now();
        let doneAt: number | null = null;
        const tick = () => {
          if (cancelled) return resolve();
          const elapsed = performance.now() - start;
          if (assetsDone && doneAt === null) doneAt = elapsed;
          let progress: number;
          if (doneAt === null) {
            progress = Math.min(elapsed / minMs, 0.92);
          } else {
            const total = Math.max(minMs, doneAt + 450);
            progress = Math.min(elapsed / total, 1);
          }
          const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
          if (counterRef.current) {
            counterRef.current.textContent = `${String(Math.round(eased * 100)).padStart(3, '0')}%`;
          }
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${eased})`;
          }
          if (topLogoRef.current) {
            topLogoRef.current.style.clipPath = `inset(0 ${(1 - eased) * 100}% 0 0)`;
          }
          if (progress >= 1) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      if (!alive()) return;
      await wait(350);
      if (!alive()) return;

      // 4 · Exit: furniture fades, mark flies to the header logo, panels wipe.
      const fadeTargets: Element[] = [
        ...metas,
        ...(taglineRef.current ? [taglineRef.current] : []),
        ...(frameRef.current ? [frameRef.current] : []),
      ];
      void Promise.all(
        fadeTargets.map((el) => waapi(el, [{ opacity: '1' }, { opacity: 0 }], { duration: 450 })),
      );

      const panelPromises: Array<Promise<void>> = [];
      const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
      if (panelStartRef.current) {
        panelPromises.push(
          waapi(panelStartRef.current, [{ transform: 'translateX(0)' }, { transform: `translateX(${-100 * rtl}%)` }], {
            duration: 950,
            delay: 420,
            easing: WIPE_EASE,
          }),
        );
      }
      if (panelEndRef.current) {
        panelPromises.push(
          waapi(panelEndRef.current, [{ transform: 'translateX(0)' }, { transform: `translateX(${100 * rtl}%)` }], {
            duration: 950,
            delay: 420,
            easing: WIPE_EASE,
          }),
        );
      }

      if (logoWrapRef.current) {
        const from = logoWrapRef.current.getBoundingClientRect();
        const target = document.querySelector<HTMLElement>('[data-nav-logo]');
        if (target) {
          const to = target.getBoundingClientRect();
          // Land on the swoosh mark itself (left ~32% of the lockup), not the whole wordmark.
          const markW = to.width * 0.32;
          const dx = to.left + markW / 2 - (from.left + from.width / 2);
          const dy = to.top + to.height / 2 - (from.top + from.height / 2);
          const scale = Math.max(markW / Math.max(from.width, 1), 0.08);
          await waapi(
            logoWrapRef.current,
            [
              { transform: 'translate(0,0) scale(1)', opacity: 1 },
              { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 1, offset: 0.75 },
              { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
            ],
            { duration: 950, easing: 'cubic-bezier(.76,0,.24,1)' },
          );
        }
      }
      await Promise.all(panelPromises);
      if (!alive()) return;
      finish();
    };

    void run();
    return () => {
      cancelled = true;
      unlock();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} data-preloader role="status" aria-label="Loading" className="ax-preloader">
      <div ref={panelStartRef} data-pre-panel="start" className="ax-pre-panel ax-pre-panel-start" />
      <div ref={panelEndRef} data-pre-panel="end" className="ax-pre-panel ax-pre-panel-end" />
      <div className="ax-pre-grain" aria-hidden="true" />

      <svg className="ax-pre-frame" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ax-pre-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0B6FB8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#0E9B78" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <rect
          ref={frameRef}
          x="0.5"
          y="0.5"
          width="calc(100% - 1px)"
          height="calc(100% - 1px)"
          fill="none"
          stroke="url(#ax-pre-grad)"
          strokeWidth="1"
          pathLength={1}
          style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
        />
      </svg>

      <span className="ax-pre-meta ax-pre-meta-tl ax-shimmer-text">International Advisory</span>
      <span className="ax-pre-meta ax-pre-meta-tr ax-shimmer-text">Türkiye · UAE · UK · Greece</span>
      <span className="ax-pre-meta ax-pre-meta-bl ax-pre-counter">
        <span ref={counterRef}>000%</span>
      </span>
      <span className="ax-pre-meta ax-pre-meta-br ax-shimmer-text">{brandConfig.workingName}</span>

      <div className="ax-pre-center">
        <div ref={logoWrapRef} className="ax-pre-logo-wrap">
          <div className="ax-pre-logo-base" aria-hidden="true">
            <LogoMark className="h-full w-full" />
          </div>
          <div ref={topLogoRef} className="ax-pre-logo-top" role="img" aria-label={brandConfig.publicName}>
            <LogoMark className="h-full w-full" />
          </div>
        </div>
        <span ref={taglineRef} className="ax-pre-tagline">
          {brandConfig.tagline}
        </span>
      </div>

      <div className="ax-pre-progress" aria-hidden="true">
        <span ref={progressRef} />
      </div>
    </div>
  );
}
