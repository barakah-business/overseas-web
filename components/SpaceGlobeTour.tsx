'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import { tourMarkets, totalProjects } from '@/data/markets';
import { siteConfig } from '@/config/site';
import type { GlobeApi } from './globe';
import { pad, prefersReducedMotion, cn } from '@/lib/utils';

/**
 * "Around the region" — space globe tour (dark navy).
 * three.js globe (dynamically imported, only on this mount) with DOM
 * markers + HQ arcs; auto-tour every 7s, hover pauses, timeline/marker
 * clicks jump. First stop auto-starts at 30% visibility.
 */
export default function SpaceGlobeTour() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const globeRef = useRef<GlobeApi | null>(null);
  const arcTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [index, setIndex] = useState(0);
  const [touring, setTouring] = useState(false);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0);

  const market = tourMarkets[index];
  const dwell = siteConfig.dwell.globeTourMs;
  const reduced = useMemo(() => prefersReducedMotion(), []);

  const stars = useMemo(() => {
    let seed = 42;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: 150 })
      .map(() => `${(rnd() * 100).toFixed(2)}vw ${(rnd() * 100).toFixed(2)}vh rgba(255,255,255,${(0.35 + rnd() * 0.65).toFixed(2)})`)
      .join(', ');
  }, []);

  /* three.js mount (dynamic ES import — chunk only loads here) */
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !siteConfig.features.globe) return;
    let disposed = false;
    let api: GlobeApi | null = null;
    import('./globe')
      .then(({ createGlobe }) => {
        if (disposed || !mount.isConnected) return;
        api = createGlobe(
          mount,
          tourMarkets.map((m) => ({
            id: m.slug,
            label: m.name,
            count: m.projectCount,
            lat: m.lat,
            lng: m.lng,
            hub: m.distanceKm === 0,
          })),
          (id) => select(id, true),
        );
        globeRef.current = api;
        const m0 = tourMarkets[0];
        api.setActive(m0.slug);
        api.focus(m0.lat, m0.lng, 1200);
      })
      .catch(() => {
        /* WebGL/texture failure: tour UI still works over the gradient */
      });
    return () => {
      disposed = true;
      api?.dispose();
      globeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goTo = useCallback((i: number, jump = false) => {
    const next = ((i % tourMarkets.length) + tourMarkets.length) % tourMarkets.length;
    setIndex(next);
    setCycle((c) => c + 1);
    const m = tourMarkets[next];
    const api = globeRef.current;
    if (api) {
      api.setActive(m.slug);
      api.focus(m.lat, m.lng, jump ? 1400 : 2200);
      if (arcTimer.current) clearTimeout(arcTimer.current);
      if (m.distanceKm === 0) {
        api.hideArcs();
      } else {
        arcTimer.current = setTimeout(() => {
          api.highlightArc(m.slug);
          api.drawArc(m.slug);
        }, jump ? 350 : 850);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = useCallback(
    (slug: string, jump = true) => {
      const i = tourMarkets.findIndex((m) => m.slug === slug);
      if (i >= 0) goTo(i, jump);
    },
    [goTo],
  );

  /* Auto-start when 30% visible */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setTouring(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(section);
    return () => io.disconnect();
  }, [reduced]);

  /* Auto-advance every dwell */
  useEffect(() => {
    if (!touring || paused || reduced) return;
    const id = setTimeout(() => goTo(index + 1), dwell);
    return () => clearTimeout(id);
  }, [touring, paused, index, dwell, goTo, reduced]);

  const facts = [
    { label: 'Projects', value: market.projectCount },
    { label: 'In progress', value: market.inProgress },
    { label: 'Completed', value: market.completed },
  ];

  return (
    <section
      id="region"
      ref={sectionRef}
      className="ax-globe-section relative overflow-hidden"
      aria-labelledby="globe-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="ax-stars" style={{ boxShadow: stars }} aria-hidden="true" />
      {/* Left haze so copy stays legible over the globe limb */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#02040c]/85 via-[#02040c]/35 to-transparent" aria-hidden="true" />

      <div className="ax-container relative z-10 flex h-full flex-col">
        <div className="grid flex-1 items-center gap-6 pb-4 pt-24 lg:grid-cols-12 lg:pt-16">
          {/* Overlay copy */}
          <div className="relative lg:col-span-5">
            <span className="ax-vertical-label absolute -start-2 top-0 hidden text-[10px] font-semibold uppercase text-white/45 xl:block" aria-hidden="true">
              {siteConfig.brand.name} around the region
            </span>
            <div className="max-w-[23rem]">
              <p data-reveal className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold-light">
                Around the Region — Flagship
              </p>
              <h2 id="globe-title" className="sr-only">Around the region</h2>

              <article className="mt-5 overflow-hidden rounded-[18px] border border-white/14 bg-white/[0.06] backdrop-blur-md" data-cursor="View">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <div key={market.slug} className="ax-globe-img-in absolute inset-0">
                    <Image src={market.image} alt={`${market.flagshipProject} — ${market.name}`} fill sizes="400px" className="object-cover" />
                  </div>
                  <span className="absolute start-3 top-3 rounded-full bg-gold px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#221a0e]">
                    {market.projectCount} projects
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-light">{market.flagshipProject}</p>
                  <h3 className="mt-1.5 font-display text-[34px] font-light leading-none">{market.name}</h3>
                  <p className="mt-1.5 text-sm text-white/65">{market.flagshipTagline}</p>
                  <dl className="mt-5 grid grid-cols-3 divide-x divide-white/12 border-y border-white/12">
                    {facts.map((f) => (
                      <div key={f.label} className="px-3 py-3.5 first:ps-0">
                        <dd className="font-display text-[26px] leading-none tabular-nums">{f.value}</dd>
                        <dt className="mt-1 text-[10px] uppercase tracking-[0.12em] text-white/50">{f.label}</dt>
                      </div>
                    ))}
                  </dl>
                  <a
                    href="#projects"
                    onClick={() => window.dispatchEvent(new CustomEvent('ax:filter-market', { detail: market.slug }))}
                    className="group mt-4 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-light"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-light/60 transition-all group-hover:bg-gold group-hover:text-[#221a0e]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                    Explore {market.name} projects
                  </a>
                </div>
              </article>

              {/* Tour controls */}
              <div className="mt-6 flex items-center gap-4">
                <p className="tabular-nums text-white/70" aria-live="polite">
                  <span className="font-display text-[26px] text-white">{pad(index + 1)}</span>
                  <span className="mx-1 text-white/40">/</span>
                  {pad(tourMarkets.length)}
                </p>
                <div className="ax-tour-progress h-[2px] flex-1 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
                  {!reduced && (
                    <span
                      key={`${index}-${cycle}-${paused ? 'p' : 'r'}`}
                      style={{ animationDuration: `${dwell}ms`, animationPlayState: paused || !touring ? 'paused' : 'running' }}
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => goTo(index - 1, true)} aria-label="Previous market" className="rounded-full border border-white/30 p-2.5 text-white transition-colors hover:border-gold-light hover:text-gold-light">
                    <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />
                  </button>
                  <button
                    onClick={() => {
                      setPaused((p) => !p);
                      setCycle((c) => c + 1);
                    }}
                    aria-label={paused ? 'Resume tour' : 'Pause tour'}
                    aria-pressed={paused}
                    className="rounded-full border border-white/30 p-2.5 text-white transition-colors hover:border-gold-light hover:text-gold-light"
                  >
                    {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                  <button onClick={() => goTo(index + 1, true)} aria-label="Next market" className="rounded-full border border-white/30 p-2.5 text-white transition-colors hover:border-gold-light hover:text-gold-light">
                    <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                  </button>
                </div>
              </div>
              <p className="mt-4 min-h-[1.5rem] text-sm text-white/60" aria-live="polite">
                {market.note}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7" aria-hidden="false">
            {/* Globe mount (three.js renders here on lg; stacked above card on mobile via order) */}
          </div>
        </div>
      </div>

      {/* Globe mount — absolutely positioned right (desktop) / stacked (mobile) */}
      <div ref={mountRef} data-globe className="ax-globe-wrap" aria-label="Interactive globe of AURELIA markets" role="img" />

      {/* Bottom timeline */}
      <div className="ax-container relative z-10 pb-10">
        <div className="relative">
          <div className="absolute inset-x-0 top-[5px] h-px bg-white/15" aria-hidden="true" />
          <div
            className="absolute top-[5px] h-px bg-gradient-to-r from-gold-light to-gold transition-all duration-1000 ease-reveal"
            style={{ width: `${(index / (tourMarkets.length - 1)) * 100}%` }}
            aria-hidden="true"
          />
          <ol className="relative flex justify-between" aria-label="Tour stops">
            {tourMarkets.map((m, i) => (
              <li key={m.slug} className={cn('flex flex-col items-center', i === 0 && 'items-start', i === tourMarkets.length - 1 && 'items-end')}>
                <button
                  onClick={() => goTo(i, true)}
                  aria-current={i === index}
                  aria-label={`${m.name}${m.distanceKm === 0 ? ' — headquarters' : ` — ${m.distanceKm.toLocaleString('en-US')} km away`}`}
                  className={cn(
                    'h-[11px] w-[11px] rounded-full border-2 transition-all duration-500',
                    i <= index ? 'border-gold-light bg-gold' : 'border-white/50 bg-transparent hover:border-gold-light',
                    i === index && 'scale-150 shadow-[0_0_14px_rgba(226,192,143,.8)]',
                  )}
                />
                <span className={cn('mt-3 text-[11px] font-bold uppercase tracking-[0.14em]', i === index ? 'text-gold-light' : 'text-white/60')}>
                  {m.name}
                  {m.distanceKm === 0 && <span className="text-white/40"> · HQ</span>}
                </span>
                <span className="text-[11px] tabular-nums text-white/40">
                  {m.distanceKm === 0 ? `${m.projectCount} projects` : `${m.distanceKm.toLocaleString('en-US')} km`}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-5 text-center text-xs uppercase tracking-[0.16em] text-white/40">
          {totalProjects} developments · 5 markets · drag the globe to look around
        </p>
      </div>
    </section>
  );
}
