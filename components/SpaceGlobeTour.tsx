'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import { tourMarkets, globeMarkets } from '@/data/markets';
import { siteConfig } from '@/config/site';
import type { GlobeApi } from './globe';
import { pad, prefersReducedMotion, cn } from '@/lib/utils';

/**
 * "Local Market Perspectives. International Access." — space globe tour.
 * three.js globe (dynamically imported, only on this mount) with DOM
 * markers + route arcs from the first destination (no HQ claim);
 * auto-tour every 7s, hover pauses, destination-strip/marker clicks jump.
 * First stop auto-starts at 30% visibility.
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
          globeMarkets.map((m) => ({
            id: m.id,
            label: m.label,
            lat: m.lat,
            lng: m.lng,
          })),
          (id) => select(id, true),
        );
        globeRef.current = api;
        const m0 = tourMarkets[0];
        api.setActive(m0.id);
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
      const globeTarget = m.id === 'dubai' ? (tourMarkets.find((x) => x.id === 'uae') ?? m) : m;
      api.setActive(globeTarget.id);
      api.focus(globeTarget.lat, globeTarget.lng, jump ? 1400 : 2200);
      if (arcTimer.current) clearTimeout(arcTimer.current);
      if (globeTarget.id === globeMarkets[0].id || m.id === 'dubai') {
        api.hideArcs();
      } else {
        arcTimer.current = setTimeout(() => {
          api.highlightArc(globeTarget.id);
          api.drawArc(globeTarget.id);
        }, jump ? 350 : 850);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = useCallback(
    (id: string, jump = true) => {
      const i = tourMarkets.findIndex((m) => m.id === id);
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

  /* Auto-advance every dwell — skip Greece unless user clicks */
  useEffect(() => {
    if (!touring || paused || reduced) return;
    const id = setTimeout(() => {
      let next = (index + 1) % tourMarkets.length;
      for (let i = 0; i < tourMarkets.length && tourMarkets[next]?.id === 'greece'; i++) {
        next = (next + 1) % tourMarkets.length;
      }
      goTo(next);
    }, dwell);
    return () => clearTimeout(id);
  }, [touring, paused, index, dwell, goTo, reduced]);

  const facts = [
    { label: 'Cities in coverage', value: String(market.cities.length || '—') },
    { label: 'Property stage', value: 'All stages' },
    { label: 'Availability', value: market.status === 'coming-soon' ? 'Coming soon' : 'On enquiry' },
  ];

  return (
    <section
      id="region"
      ref={sectionRef}
      className="ax-globe-section relative"
      aria-labelledby="globe-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span id="destinations" className="absolute -top-24" aria-hidden="true" />
      <div className="ax-stars" style={{ boxShadow: stars }} aria-hidden="true" />
      {/* Left haze so copy stays legible over the globe limb */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#02040c]/85 via-[#02040c]/35 to-transparent" aria-hidden="true" />

      {/* pointer-events-none on the overlay shell so drags reach the canvas;
          interactive children re-enable them below */}
      <div className="ax-container pointer-events-none relative z-10 flex flex-col">
        <div className="grid gap-10 lg:gap-6 items-start lg:grid-cols-12 pb-10 pt-16 lg:pt-20">
          {/* Overlay copy */}
          <div className="pointer-events-auto relative lg:col-span-5">
            <span className="ax-vertical-label absolute -start-10 top-24 hidden text-[10px] font-semibold uppercase text-white/35 xl:block pointer-events-none" aria-hidden="true">
              {siteConfig.brand.fullName} — our destinations
            </span>
            <div className="mx-auto max-w-[32rem] lg:max-w-[30rem] lg:mx-0">
              <p data-reveal className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#7FD1AE]">
                OUR DESTINATIONS
              </p>
              <h2 id="globe-title" data-reveal="clip" className="mt-3 font-display text-[34px] font-light leading-[1.12]">
                Local Market Perspectives. <em className="italic text-[#7FD1AE]">International Access.</em>
              </h2>
              <p data-reveal className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
                Our advisory network is designed to help clients compare selected property markets through relevant local information and professional connections. Service scope and local representation differ by destination.
              </p>

              <article className="mt-5 overflow-hidden rounded-[18px] border border-white/14 bg-white/[0.06] backdrop-blur-md" data-cursor="View">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <div key={market.id} className="ax-globe-img-in absolute inset-0">
                    <Image src={market.heroImage} alt={market.label} fill sizes="400px" className="object-cover" />
                  </div>
                  <span className="absolute start-3 top-3 rounded-full bg-brand-teal px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                    Advisory coverage
                  </span>
                </div>
                <div className="p-5 sm:p-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7FD1AE] break-words line-clamp-2">
                    {market.panelEyebrow}
                  </p>
                  <h3 className="mt-1.5 font-display text-[34px] font-light leading-none">{market.label}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-white/65">{market.panelCopy}</p>
                  <dl className="mt-5 grid grid-cols-3 gap-4 border-y border-white/12 py-3">
                    {facts.map((f) => (
                      <div key={f.label} className="min-w-0">
                        <dd className={cn('font-display leading-none tabular-nums', /^\d+/.test(f.value) ? 'text-[22px]' : 'text-[16px]')}>{f.value}</dd>
                        <dt className="mt-1.5 text-[10px] uppercase leading-tight tracking-[0.12em] text-white/50">{f.label}</dt>
                      </div>
                    ))}
                  </dl>
                  {market.status === 'coming-soon' ? (
                    <span className="group mt-5 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40" aria-disabled="true">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                      {market.label} — coming soon
                    </span>
                  ) : (
                    <a
                      href="#properties"
                      onClick={() => window.dispatchEvent(new CustomEvent('ax:filter-market', { detail: market.id }))}
                      className="group mt-5 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7FD1AE]"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-green/60 transition-all group-hover:bg-brand-teal group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                      View Market Properties
                    </a>
                  )}
                </div>
              </article>

              {/* Tour controls */}
              <div className="mt-5 flex items-center gap-4">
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
                  <button onClick={() => goTo(index - 1, true)} aria-label="Previous market" className="rounded-full border border-white/30 p-3.5 text-white transition-colors hover:border-brand-green hover:text-brand-green">
                    <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />
                  </button>
                  <button
                    onClick={() => {
                      setPaused((p) => !p);
                      setCycle((c) => c + 1);
                    }}
                    aria-label={paused ? 'Resume tour' : 'Pause tour'}
                    aria-pressed={paused}
                    className="rounded-full border border-white/30 p-3.5 text-white transition-colors hover:border-brand-green hover:text-brand-green"
                  >
                    {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                  <button onClick={() => goTo(index + 1, true)} aria-label="Next market" className="rounded-full border border-white/30 p-3.5 text-white transition-colors hover:border-brand-green hover:text-brand-green">
                    <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                  </button>
                </div>
              </div>
              <p className="mt-3 min-h-[1.5rem] text-[13px] text-white/60" aria-live="polite">
                {market.note}
              </p>
            </div>
          </div>

          <div className="relative lg:col-span-7">
            <div ref={mountRef} data-globe className="ax-globe-wrap mx-auto aspect-square w-full max-w-[min(70vh,760px)] lg:ms-auto lg:me-0" aria-label="Interactive globe of advisory destinations. Use the destination buttons to explore each market." role="group" />
          </div>
        </div>
      </div>

      {/* Destination strip (neutral — replaces the old distance timeline) */}
      <div className="ax-container pointer-events-none relative z-10 pt-8 pb-12">
        <div className="pointer-events-auto relative">
          <div className="absolute inset-x-0 top-[5px] h-px bg-white/15" aria-hidden="true" />
          <div
            className="absolute top-[5px] h-px bg-gradient-to-r from-brand-blue to-brand-teal transition-all duration-1000 ease-reveal"
            style={{ width: `${(index / (tourMarkets.length - 1)) * 100}%` }}
            aria-hidden="true"
          />
          <ol className="relative flex justify-between" aria-label="Destination tour stops">
            {tourMarkets.map((m, i) => (
              <li key={m.id} className={cn('flex flex-col items-center', i === 0 && 'items-start', i === tourMarkets.length - 1 && 'items-end')}>
                <button
                  onClick={() => goTo(i, true)}
                  aria-current={i === index}
                  aria-label={m.label}
                  className={cn(
                    'h-[11px] w-[11px] rounded-full border-2 transition-all duration-500',
                    i <= index
                      ? 'border-brand-green bg-brand-teal'
                      : 'border-white/50 bg-transparent hover:border-brand-green',
                    i === index && 'scale-150 shadow-[0_0_14px_rgba(14,155,120,.8)]',
                  )}
                />
                <span className={cn('mt-3 text-[11px] font-bold uppercase tracking-[0.14em]', i === index ? 'text-[#7FD1AE]' : 'text-white/60')}>
                  {m.label}
                </span>
                <span className="text-[11px] tabular-nums text-white/40">
                  {m.cities.length ? `${m.cities.length} cities` : 'On enquiry'}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-4 pe-16 text-center text-xs uppercase tracking-[0.16em] text-white/40 lg:pe-0">
          <span className="hidden md:inline">Türkiye · UAE · United Kingdom · Greece</span>
          — drag the globe to look around
        </p>
      </div>
    </section>
  );
}
