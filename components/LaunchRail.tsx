'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { newlyLaunchedProjects } from '@/data/projects';
import { siteConfig } from '@/config/site';
import { pad, prefersReducedMotion, cn } from '@/lib/utils';

/**
 * "Newly launched" glass rail (desktop only — hidden <1024px by the hero layout).
 * One slide visible, crossfading every `dwell.heroRailMs` (6000ms) with
 * segmented progress bars; hover/focus pauses the cycle.
 */
export default function LaunchRail({ ready }: { ready: boolean }) {
  const projects = newlyLaunchedProjects;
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
      aria-label="Newly launched projects"
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="inline-flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-gold-light">
          <span className="ax-pulse-dot" aria-hidden="true" />
          Newly launched
        </span>
        <span className="tabular-nums text-sm text-white/70" aria-live="polite">
          <span className="font-display text-[22px] text-white">{pad(index + 1)}</span>
          <span className="mx-1 text-white/40">/</span>
          {pad(projects.length)}
        </span>
      </div>

      {/* Stage: one visible slide */}
      <div className="relative h-[112px]">
        {projects.map((p, i) => (
          <a
            key={p.id}
            href="#projects"
            onClick={() => go(i)}
            aria-current={i === index}
            tabIndex={i === index ? 0 : -1}
            className={cn('ax-rail-slide group flex items-center gap-4', i === index && 'is-active')}
            data-cursor="View"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.image}
              alt={p.name}
              loading={i === 0 ? undefined : 'lazy'}
              className="h-[104px] w-[112px] shrink-0 rounded-[10px] object-cover"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
                {p.country} · {p.location}
              </span>
              <span className="mt-1 block truncate font-display text-[26px] leading-tight text-white">
                {p.name}
              </span>
              <span className="mt-1.5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-gold-light">
                {p.status}
              </span>
            </span>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-500 group-hover:rotate-45 group-hover:border-gold-light group-hover:text-gold-light">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </a>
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
            aria-label={`Previous launch — ${activeProject.name}`}
            className="rounded-full border border-white/30 p-2.5 text-white transition-colors hover:border-gold-light hover:text-gold-light"
          >
            <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Next launch"
            className="rounded-full border border-white/30 p-2.5 text-white transition-colors hover:border-gold-light hover:text-gold-light"
          >
            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
          </button>
        </div>
      </div>
    </div>
  );
}
