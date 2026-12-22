'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { siteConfig } from '@/config/site';
import { prefersReducedMotion } from '@/lib/utils';

const BALLOON_COLORS = ['#0B7A5F', '#2BAE85', '#52616B', '#7FC3EF', '#8fa3bf', '#d9c9a8'];

function makeBalloonSprite(color: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 72;
  c.height = 110;
  const g = c.getContext('2d');
  if (!g) return c;
  const grad = g.createRadialGradient(28, 26, 6, 36, 42, 42);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.25, color);
  grad.addColorStop(1, color);
  g.globalAlpha = 0.92;
  g.fillStyle = grad;
  g.beginPath();
  g.ellipse(36, 40, 26, 32, 0, 0, Math.PI * 2);
  g.fill();
  // knot
  g.beginPath();
  g.moveTo(31, 70);
  g.lineTo(41, 70);
  g.lineTo(36, 79);
  g.closePath();
  g.fill();
  // highlight
  g.globalAlpha = 0.55;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.ellipse(27, 28, 7, 11, -0.4, 0, Math.PI * 2);
  g.fill();
  // curly string
  g.globalAlpha = 0.8;
  g.strokeStyle = color;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(36, 79);
  g.bezierCurveTo(28, 88, 44, 92, 36, 102);
  g.stroke();
  return c;
}

/**
 * Optional seasonal layer (single file, config-driven).
 * Enabled by date/campaign via `features.seasonalLayer`, forced with
 * `?preview=1`, forced off with `?preview=0`.
 * Draws on one fixed canvas: (a) a waving flag beside the header logo
 * (1px vertical strips, sine displacement + per-strip light/shadow),
 * (b) pre-rendered balloon sprites drifting over the hero.
 * Plus (c) a greeting pill whose letters glow in sequence.
 * Pauses on hidden tabs; static frame for reduced-motion.
 */
export default function SeasonalLayer({ enabled: enabledProp }: { enabled?: boolean } = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [showPill, setShowPill] = useState(true);
  const slogan = siteConfig.features.seasonalSlogan;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const preview = params.get('preview');
    setEnabled(preview === '1' ? true : preview === '0' ? false : enabledProp ?? siteConfig.features.seasonalLayer);
  }, [enabledProp]);

  useEffect(() => {
    if (!enabled) return;
    const onScroll = () => setShowPill(window.scrollY < window.innerHeight * 0.75);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [enabled]);

  const pillParts = useMemo(() => {
    const isArabic = /[\u0600-\u06FF]/.test(slogan);
    return isArabic ? slogan.split(' ') : slogan.split('');
  }, [slogan]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = prefersReducedMotion();

    const sprites = BALLOON_COLORS.map(makeBalloonSprite);
    const balloons = Array.from({ length: 9 }, (_, i) => ({
      x: Math.random(),
      y: -Math.random() * 0.9,
      speed: 0.00016 + Math.random() * 0.00022,
      sway: 6 + Math.random() * 14,
      phase: i * 1.7,
      sprite: sprites[i % sprites.length],
      scale: 0.55 + Math.random() * 0.5,
    }));

    let raf = 0;
    let last = performance.now();
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const drawFlag = (now: number) => {
      const logo = document.querySelector<HTMLElement>('[data-nav-logo]');
      if (!logo) return;
      const rect = logo.getBoundingClientRect();
      if (rect.width === 0) return;
      const rtl = document.documentElement.dir === 'rtl';
      const flagH = Math.max(rect.height * 0.92, 18);
      const flagW = flagH * 1.45;
      const fx = rtl ? rect.left - flagW - 10 : rect.right + 10;
      const fy = rect.top + (rect.height - flagH) / 2;
      const time = reduced ? 0 : now * 0.004;
      const strip = 2;
      for (let x = 0; x < flagW; x += strip) {
        const t = x / flagW;
        const wave = Math.sin(t * Math.PI * 2.2 + time) * 3.2 * t;
        const light = 0.82 + 0.18 * Math.cos(t * Math.PI * 2.2 + time);
        ctx.fillStyle = t < 0.32 ? `rgb(${245 * light},${242 * light},${236 * light})` : `rgb(${201 * light},${167 * light},${124 * light})`;
        ctx.fillRect(fx + x, fy + wave, strip + 0.5, flagH);
      }
      // pole
      ctx.fillStyle = 'rgba(245,242,236,.85)';
      ctx.fillRect(fx - 1.5, fy - 3, 1.5, flagH + 5);
    };

    const draw = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawFlag(now);
      const heroVisible = window.scrollY < window.innerHeight * 1.1 && !document.hidden;
      if (heroVisible) {
        balloons.forEach((b) => {
          if (!reduced) b.y += b.speed * dt * 3.2;
          if (b.y > 1.15) {
            b.y = -0.15;
            b.x = Math.random();
          }
          const x = b.x * canvas.width + Math.sin(now * 0.001 + b.phase) * b.sway;
          const y = b.y * canvas.height;
          const w = 72 * b.scale;
          const h = 110 * b.scale;
          ctx.drawImage(b.sprite, x - w / 2, y - h / 2, w, h);
        });
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[90] h-full w-full" aria-hidden="true" />
      <div
        className="ax-seasonal-pill rounded-full border border-white/30 bg-black/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md transition-opacity duration-700"
        style={{ opacity: showPill ? 1 : 0, pointerEvents: 'none' }}
        aria-hidden="true"
      >
        {pillParts.map((part, i) => (
          <span key={i} className="ax-seasonal-letter" style={{ '--i': i } as React.CSSProperties}>
            {part === ' ' ? ' ' : part}
          </span>
        ))}
      </div>
    </>
  );
}
