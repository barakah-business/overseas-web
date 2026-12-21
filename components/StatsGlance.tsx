'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { stats } from '@/data/content';
import { formatStat, prefersReducedMotion } from '@/lib/utils';

const GLANCE_ART =
  'https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=2000&auto=format&fit=crop';

/**
 * "At a Glance" (sand). Faint architectural line-art behind; big serif
 * numbers count up once when 40% visible (1.2s ease-out, tabular).
 */
export default function StatsGlance() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nums = Array.from(root.querySelectorAll<HTMLElement>('[data-count]'));
    const renderAll = (final: boolean) => {
      nums.forEach((el) => {
        const target = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals ?? 0);
        const group = el.dataset.group === '1';
        el.textContent = formatStat(final ? target : 0, decimals, group);
      });
    };
    if (prefersReducedMotion()) {
      renderAll(true);
      return;
    }
    renderAll(false);
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        nums.forEach((el) => {
          const target = Number(el.dataset.count);
          const decimals = Number(el.dataset.decimals ?? 0);
          const group = el.dataset.group === '1';
          const start = performance.now();
          const dur = 1200;
          const tick = (now: number) => {
            const t = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = formatStat(target * eased, decimals, group);
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  return (
    <section id="about" ref={rootRef} className="ax-hero-next relative overflow-hidden bg-sand py-24 md:py-32" aria-labelledby="glance-title">
      <div className="ax-glance-art pointer-events-none absolute inset-0 opacity-50" aria-hidden="true">
        <Image src={GLANCE_ART} alt="" fill sizes="100vw" className="object-cover opacity-[0.35] grayscale" />
      </div>
      <div className="ax-container relative text-center">
        <p data-reveal className="ax-eyebrow justify-center text-bronze-d">
          At a Glance
        </p>
        <h2
          id="glance-title"
          data-reveal="clip"
          className="ax-h2 mx-auto mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
        >
          Real Estate Development &amp; Investment Since 2008
        </h2>
        <p data-reveal className="mx-auto mt-6 max-w-xl leading-relaxed text-ink-2">
          From a single Doha studio to five markets and a pipeline of landmark destinations — growth measured
          not only in units, but in the districts our projects leave behind.
        </p>

        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 border-t border-[var(--line)] lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              data-reveal
              className={
                'border-[var(--line)] px-5 py-9 text-center lg:py-12 ' +
                (i > 0 ? 'border-s' : '') +
                (i >= 2 ? ' border-t lg:border-t-0' : '') +
                (i === 2 ? ' border-s-0 lg:border-s' : '')
              }
            >
              <p className="font-display text-[clamp(2.6rem,5vw,4rem)] font-light leading-none tabular-nums text-ink">
                {s.prefix}
                <span data-count={s.value} data-decimals={s.decimals ?? 0} data-group={s.group ? '1' : '0'}>
                  0
                </span>
                {s.suffix && <span className="ms-2 align-middle text-[0.42em] uppercase tracking-[0.08em] text-bronze-d">{s.suffix}</span>}
              </p>
              <p className="mx-auto mt-4 max-w-[210px] text-[0.72rem] font-semibold uppercase leading-relaxed tracking-[0.08em] text-ink-2">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
