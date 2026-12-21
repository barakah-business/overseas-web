'use client';

import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/config/site';
import { LogoMark, LogoSwooshStroke } from './Logo';
import { waapi, wait } from '@/lib/motion';
import { markPreloaderDone, prefersReducedMotion } from '@/lib/utils';

// Versioned per brand/reskin so a timestamp saved by an earlier build on the
// same origin doesn't suppress this preloader's first run.
const STORAGE_KEY = 'opbc-preloader-at-v1';
const DAY_MS = 24 * 60 * 60 * 1000;
const WIPE_EASE = 'cubic-bezier(.65,0,.35,1)';

/**
 * Preloader (once per 24h — localStorage timestamp, versioned key for
 * this brand; `?preloader=1` forces a replay, `no-preloader` class /
 * config flag disables it; <noscript> hides it in layout).
 * Two night panels + film grain; frame strokes in, shimmer meta fades,
 * the swoosh draws itself and colour blooms from the oval while the
 * counter runs, then the mark flies to the header logo and panels split.
 * On finish it dispatches `preloader-done` — every entrance waits for it.
 */
export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelStartRef = useRef<HTMLDivElement>(null);
  const panelEndRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<SVGRectElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const colourRef = useRef<HTMLDivElement>(null);
  const swooshRef = useRef<HTMLDivElement>(null);
  const shineRef = useRef<HTMLDivElement>(null);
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
        /* private mode — preloader simply replays next visit */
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

    const params = new URLSearchParams(window.location.search);
    const forceReplay = params.get('preloader') === '1' || params.has('preloader') && params.get('preloader') !== '0';
    if (
      !siteConfig.features.preloader ||
      document.documentElement.classList.contains('no-preloader') ||
      (!forceReplay && seenRecently())
    ) {
      skip();
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    if (prefersReducedMotion()) {
      // Simple 300ms fade only.
      waapi(root, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).then(() => {
        if (!cancelled) finish();
      });
      return () => {
        cancelled = true;
      };
    }

    // Lock scroll (compensate scrollbar width so layout doesn't jump).
    lockedRef.current = true;
    document.documentElement.dataset.preloading = 'true';
    const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarW > 0) document.body.style.paddingRight = `${scrollbarW}px`;

    const run = async () => {
      const metas = Array.from(root.querySelectorAll<HTMLElement>('.ax-pre-meta'));
      const alive = () => !cancelled && root.isConnected;

      // 1 · Frame rectangle strokes itself (dashoffset 1 → 0, 1.4s).
      if (frameRef.current) {
        void waapi(
          frameRef.current,
          [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
          { duration: 1400, easing: WIPE_EASE },
        );
      }
      // 2 · Corner meta fades in, 0.1s stagger from 0.5s.
      metas.forEach((el, i) => {
        void waapi(el, [{ opacity: 0 }, { opacity: 1 }], {
          duration: 600,
          delay: 500 + i * 100,
        });
      });

      await wait(600);
      if (!alive()) return;

      // 3 · Swoosh mark fades/scales in (stroke draws via CSS), then the
      //     colour layer blooms from the oval while the counter runs.
      if (logoWrapRef.current) {
        void waapi(
          logoWrapRef.current,
          [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }],
          { duration: 800 },
        );
      }
      await wait(120);
      if (!alive()) return;

      const counterAnim = new Promise<void>((resolve) => {
        const start = performance.now();
        const dur = 2200;
        const tick = (now: number) => {
          if (cancelled) return resolve();
          const t = Math.min((now - start) / dur, 1);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          if (counterRef.current) {
            counterRef.current.textContent = `${String(Math.round(eased * 100)).padStart(3, '0')} %`;
          }
          if (colourRef.current) {
            colourRef.current.style.clipPath = `circle(${(eased * 130).toFixed(1)}% at 22% 48%)`;
          }
          if (swooshRef.current) {
            // Trace lines fade away as the colour bloom takes over.
            swooshRef.current.style.opacity = String(1 - eased * 0.88);
          }
          if (t < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });

      if (taglineRef.current) {
        void waapi(
          taglineRef.current,
          [
            { opacity: 0, letterSpacing: '.2em' },
            { opacity: 0.9, letterSpacing: '.5em' },
          ],
          { duration: 1300 },
        );
      }
      await counterAnim;
      if (!alive()) return;

      // 4 · Diagonal blue/teal shine sweeps once, then hold ~750ms.
      if (shineRef.current) {
        await waapi(
          shineRef.current,
          [
            { transform: 'translateX(-130%) skewX(-12deg)' },
            { transform: 'translateX(130%) skewX(-12deg)' },
          ],
          { duration: 900, easing: WIPE_EASE },
        );
      }
      await wait(750);
      if (!alive()) return;

      // 5a · Meta / tagline / frame fade out.
      const fadeTargets: Element[] = [
        ...metas,
        ...(taglineRef.current ? [taglineRef.current] : []),
        ...(frameRef.current ? [frameRef.current] : []),
      ];
      await Promise.all(
        fadeTargets.map((el) => waapi(el, [{ opacity: '1' }, { opacity: 0 }], { duration: 450 })),
      );
      if (!alive()) return;

      // 5b · Logo flies to the header logo position (measured deltas).
      const panels: Array<Promise<void>> = [];
      if (logoWrapRef.current) {
        const from = logoWrapRef.current.getBoundingClientRect();
        const target = document.querySelector<HTMLElement>('[data-nav-logo]');
        if (target) {
          const to = target.getBoundingClientRect();
          // Land on the swoosh portion of the header lockup (left ~32%).
          const markW = to.width * 0.32;
          const dx = to.left + markW / 2 - (from.left + from.width / 2);
          const dy = to.top + to.height / 2 - (from.top + from.height / 2);
          const scale = Math.max(markW / Math.max(from.width, 1), 0.08);
          await waapi(
            logoWrapRef.current,
            [
              { transform: 'translate(0,0) scale(1)', opacity: 1 },
              { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 1, offset: 0.8 },
              { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
            ],
            { duration: 1000, easing: 'cubic-bezier(.76,0,.24,1)' },
          );
        }
      }
      if (!alive()) return;

      // 5c · Panels slide apart (start → -100%, end → +100%, physical dirs).
      const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
      if (panelStartRef.current) {
        panels.push(
          waapi(panelStartRef.current, [{ transform: 'translateX(0)' }, { transform: `translateX(${-100 * rtl}%)` }], {
            duration: 1050,
            delay: 350,
            easing: WIPE_EASE,
          }),
        );
      }
      if (panelEndRef.current) {
        panels.push(
          waapi(panelEndRef.current, [{ transform: 'translateX(0)' }, { transform: `translateX(${100 * rtl}%)` }], {
            duration: 1050,
            delay: 350,
            easing: WIPE_EASE,
          }),
        );
      }
      await Promise.all(panels);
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

  const { brand } = siteConfig;

  return (
    <div ref={rootRef} data-preloader role="status" aria-label="Loading" className="ax-preloader">
      <div ref={panelStartRef} data-pre-panel="start" className="ax-pre-panel ax-pre-panel-start" />
      <div ref={panelEndRef} data-pre-panel="end" className="ax-pre-panel ax-pre-panel-end" />
      <div className="ax-pre-grain" aria-hidden="true" />

      <svg className="ax-pre-frame" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ax-pre-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0B6FB8" stopOpacity="0.7" />
            <stop offset="1" stopColor="#0E9B78" stopOpacity="0.7" />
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

      <span className="ax-pre-meta ax-pre-meta-tl ax-shimmer">{brand.marketsLine}</span>
      <span className="ax-pre-meta ax-pre-meta-tr ax-shimmer">{brand.fullName}</span>
      <span className="ax-pre-meta ax-pre-meta-bl ax-shimmer ax-pre-counter">
        <span ref={counterRef}>000 %</span>
      </span>
      <span className="ax-pre-meta ax-pre-meta-br ax-shimmer">{brand.tagline}</span>

      <div className="ax-pre-center">
        <div ref={logoWrapRef} className="ax-pre-logo-wrap overflow-hidden">
          <div className="ax-pre-logo-base" aria-hidden="true">
            <LogoMark className="h-full w-full" />
          </div>
          <div ref={swooshRef} className="absolute inset-0" aria-hidden="true">
            <LogoSwooshStroke className="ax-pre-swoosh absolute inset-0 h-full w-full" />
          </div>
          <div ref={colourRef} className="ax-pre-logo-top" role="img" aria-label={brand.fullName}>
            <LogoMark className="h-full w-full" />
          </div>
          <div ref={shineRef} className="ax-pre-shine" aria-hidden="true" />
        </div>
        <span ref={taglineRef} className="ax-pre-tagline">
          {brand.tagline}
        </span>
      </div>
    </div>
  );
}
