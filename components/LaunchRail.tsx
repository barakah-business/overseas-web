'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PropertyOpportunity } from '@/lib/siteTypes';
import { siteConfig } from '@/config/site';
import { pad, prefersReducedMotion, cn } from '@/lib/utils';

/**
 * Featured Property Opportunities glass rail (desktop only — hidden <1024px).
 * One slide visible, crossfading every `dwell.heroRailMs` (5000ms) with
 * segmented progress bars; hover/focus pauses the cycle.
 */
export default function LaunchRail({ ready, projects }: { ready: boolean; projects: PropertyOpportunity[] }) {
  const dwell = siteConfig.dwell.heroRailMs;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0);
  const reducedRef = useRef(false);

  const go = useCallback(
    (i: number) => {
      setIndex(((i % projects.length) + projects.length) % projects.length);
      setCycle((c) => c + 1);
    },
    [projects.length],
  );

  useEffect(() => {
    reducedRef.current = prefersReducedMotion();
  }, []);

  useEffect(() => {
    if (!ready || paused || reducedRef.current) return;
    const id = setTimeout(() => go(index + 1), dwell);
    return () => clearTimeout(id);
  }, [ready, paused, index, dwell, go]);

  const activeProject = projects[index];

  return (
    <div
      className="ax-rail-card w-full max-w-[560px] justify-self-end p-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setCycle((c) => c + 1);
      }}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-label="Featured property opportunities"
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="inline-flex items-center gap-3.5 text-[9px] font-bold uppercase leading-tight tracking-[0.2em] text-[#7FD1AE]">
          <span className="ax-pulse-dot" aria-hidden="true" />
          Featured Property Opportunities
        </span>
        <span className="tabular-nums text-sm text-white/70" aria-live="polite">
          <span className="font-display text-[22px] text-white">{pad(index + 1)}</span>
          <span className="mx-1 text-white/40">/</span>
          {pad(projects.length)}
        </span>
      </div>

      {/* Stage: one visible slide */}
      <div className="relative h-[126px]">
        {projects.map((p, i) => (
          <button
            type="button"
            key={p.id}
            onClick={() => go(i)}
            aria-current={i === index}
            tabIndex={i === index ? 0 : -1}
            className={cn('ax-rail-slide group flex w-full items-center gap-4 text-left', i === index && 'is-active')}
            data-cursor="View"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.images[0]}
              alt={p.title}
              loading={i === 0 ? undefined : 'lazy'}
              className="h-[104px] w-[112px] shrink-0 rounded-[10px] object-cover"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
                {p.city} · {p.country}
              </span>
              <span className="mt-1 block line-clamp-2 font-display text-[22px] leading-tight text-white">
                {p.title}
              </span>
              <span className="mt-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#7FD1AE]">
                {p.stage} · {p.propertyType}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-white/60">
                Price on request · Subject to confirmation
              </span>
            </span>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-500 group-hover:rotate-45 group-hover:border-brand-green group-hover:text-brand-green">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>
        ))}
      </div>

      {/* Segmented progress + controls */}
      <div className="mt-4 flex items-center gap-4">
        <div className="flex flex-1 gap-1.5" aria-hidden="true">
          {projects.map((p, i) => (
            <span key={p.id} className={cn('ax-rail-seg', i < index && 'is-done', i === index && 'is-active')}>
              {i === index && (
                <span
                  key={`${index}-${cycle}`}
                  style={{
                    animationDuration: `${dwell}ms`,
                    animationPlayState: paused ? 'paused' : 'running',
                  }}
                />
              )}
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => go(index - 1)}
            aria-label={`Previous opportunity — ${activeProject.title}`}
            className="rounded-full border border-white/30 p-3.5 text-white transition-colors hover:border-brand-green hover:text-brand-green"
          >
            <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Next opportunity"
            className="rounded-full border border-white/30 p-3.5 text-white transition-colors hover:border-brand-green hover:text-brand-green"
          >
            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
          </button>
        </div>
      </div>
    </div>
  );
}
