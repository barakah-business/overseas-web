'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import type { Market, PropertyOpportunity } from '@/lib/siteTypes';
import { siteConfig } from '@/config/site';
import type { GlobeApi } from './globe';
import { pad, prefersReducedMotion, cn } from '@/lib/utils';

/**
 * Destinations ("Around the region") — rebuilt after studying the reference
 * pattern (large market image with a count chip, country eyebrow, featured
 * title + tagline, three figures, explore link, 01 / 05 position indicator).
 * Updated 2026-12-23 per client request: the three.js globe returns as a
 * zoomed-in cover background for the whole section. It is INTERACTIVE —
 * drag (mouse/touch) rotates it and markers stay attached/clickable — but it
 * never rotates on its own (no idle spin, no camera focus moves; slide
 * auto-advance only changes which marker is highlighted). Copy sits in its
 * own column over a left-hand scrim so text stays legible.
 * Desktop: image and details side by side. Mobile: stacked card. All slides
 * stay in the DOM (inactive ones hidden); prev/next are keyboard-operable
 * buttons; auto-advance pauses on hover/focus and honours reduced motion.
 *
 * Figures are derived from the supplied CMS data only (city list and the
 * published property records) — no counts are invented.
 */
export default function SpaceGlobeTour({
  tourMarkets,
  globeMarkets = [],
  properties = [],
}: {
  tourMarkets: Market[];
  globeMarkets?: Market[];
  properties?: PropertyOpportunity[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const globeApiRef = useRef<GlobeApi | null>(null);
  const [index, setIndex] = useState(0);
  const [touring, setTouring] = useState(false);
  const [paused, setPaused] = useState(false);

  const market = tourMarkets[index];
  const dwell = siteConfig.dwell.globeTourMs;
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const canAuto = touring && !paused && !reduced;

  const goTo = useCallback(
    (i: number) => {
      setIndex(((i % tourMarkets.length) + tourMarkets.length) % tourMarkets.length);
    },
    [tourMarkets.length],
  );

  /* Cover globe: mounted once; drag-rotatable by the user, never auto-rotated/focused. */
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !siteConfig.features.globe || globeMarkets.length === 0) return;
    let disposed = false;
    let api: GlobeApi | null = null;
    import('./globe')
      .then(({ createGlobe }) => {
        if (disposed || !mount.isConnected) return;
        api = createGlobe(
          mount,
          globeMarkets.map((m) => ({ id: m.id, label: m.label, lat: m.lat, lng: m.lng })),
          (id) => {
            const i = tourMarkets.findIndex((m) => m.id === id);
            if (i >= 0) goTo(i);
          },
        );
        globeApiRef.current = api;
        const first = tourMarkets[0];
        if (first) api.setActive(first.id === 'dubai' ? 'uae' : first.id);
      })
      .catch(() => {
        /* WebGL/texture failure: details UI still works over the gradient */
      });
    return () => {
      disposed = true;
      api?.dispose();
      globeApiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Highlight the active market's globe marker (Dubai shares the UAE marker). */
  useEffect(() => {
    const api = globeApiRef.current;
    if (!api || !market) return;
    api.setActive(market.id === 'dubai' ? 'uae' : market.id);
  }, [index, market]);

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

  /* Auto-advance every dwell — skip Greece unless the user selects it */
  useEffect(() => {
    if (!canAuto) return;
    const id = setTimeout(() => {
      let next = (index + 1) % tourMarkets.length;
      for (let i = 0; i < tourMarkets.length && tourMarkets[next]?.id === 'greece'; i++) {
        next = (next + 1) % tourMarkets.length;
      }
      goTo(next);
    }, dwell);
    return () => clearTimeout(id);
  }, [canAuto, index, dwell, goTo, tourMarkets]);

  if (!market) return null;

  const marketProperties = properties.filter((p) => p.marketId === market.id);
  const featured = marketProperties.find((p) => p.featured) ?? marketProperties[0];
  const facts = [
    { label: 'Cities in coverage', value: market.cities.length ? String(market.cities.length) : '—' },
    { label: 'Opportunities listed', value: String(marketProperties.length) },
    {
      label: 'Featured opportunities',
      value: String(marketProperties.filter((p) => p.featured).length),
    },
  ];

  return (
    <section
      id="region"
      ref={sectionRef}
      className="ax-globe-section relative overflow-hidden lg:flex lg:min-h-[760px] lg:items-center"
      aria-labelledby="globe-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span id="destinations" className="absolute -top-24" aria-hidden="true" />
      {/* Static zoomed globe covering the whole section (markers always in frame) */}
      <div ref={mountRef} data-globe className="ax-globe-cover absolute inset-0" aria-hidden="true" />
      {/* Legibility scrims: strong on the left where copy sits; bottom-up on mobile */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060f16]/92 via-[#060f16]/60 to-[#060f16]/5" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-[#060f16]/45 lg:hidden" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060f16]/85 via-transparent to-[#060f16]/30 lg:hidden" aria-hidden="true" />
      <div className="ax-container pointer-events-none relative z-10 w-full pb-16 pt-16 lg:pb-24 lg:pt-24">
        <p data-reveal className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#7FD1AE]">
          Our Destinations
        </p>
        <h2
          id="globe-title"
          data-reveal="clip"
          className="mt-3 max-w-3xl font-display text-[34px] font-light leading-[1.12] md:text-[44px]"
        >
          Local Market Perspectives. <em className="italic text-[#7FD1AE]">International Access.</em>
        </h2>
        <p data-reveal className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70">
          Our advisory network is designed to help clients compare selected property markets through relevant
          local information and professional connections. Service scope and local representation differ by
          destination.
        </p>

        <div role="group" aria-roledescription="carousel" aria-label="Destination markets" className="pointer-events-none mt-10">
          <div className="pointer-events-auto max-w-[36rem]">
            {/* Details panel */}
            <div className="flex min-w-0 flex-col justify-center">
              {tourMarkets.map((m, i) => {
                const propsFor = properties.filter((p) => p.marketId === m.id);
                const feat = propsFor.find((p) => p.featured) ?? propsFor[0];
                const active = i === index;
                return (
                  <div key={m.id} hidden={!active} aria-hidden={!active}>
                    <div key={active ? m.id : 'idle'} className={cn(active && 'ax-globe-img-in motion-reduce:animate-none')}>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7FD1AE] break-words">
                        {m.panelEyebrow}
                      </p>
                      <h3 className="mt-2 font-display text-[36px] font-light leading-[1.05] break-words md:text-[44px]">
                        {m.label}
                      </h3>
                      {feat && active ? (
                        <p className="mt-3 font-display text-[20px] italic leading-snug text-white/85 break-words">
                          {feat.title}
                        </p>
                      ) : null}
                      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/70">{m.panelCopy}</p>

                      <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-white/12 py-4">
                        {(active
                          ? facts
                          : [
                              { label: 'Cities in coverage', value: m.cities.length ? String(m.cities.length) : '—' },
                              { label: 'Opportunities listed', value: String(propsFor.length) },
                              { label: 'Featured opportunities', value: String(propsFor.filter((p) => p.featured).length) },
                            ]
                        ).map((f) => (
                          <div key={f.label} className="min-w-0">
                            <dd className="font-display text-[24px] leading-none tabular-nums break-words">{f.value}</dd>
                            <dt className="mt-1.5 text-[10px] uppercase leading-tight tracking-[0.12em] text-white/50">
                              {f.label}
                            </dt>
                          </div>
                        ))}
                      </dl>

                      {m.status === 'coming-soon' ? (
                        <span className="mt-6 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40" aria-disabled="true">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25">
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                          {m.label} — coming soon
                        </span>
                      ) : (
                        <a
                          href={`/destinations/${m.slug}`}
                          tabIndex={active ? undefined : -1}
                          className="group mt-6 inline-flex min-h-[44px] items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7FD1AE]"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-green/60 transition-all group-hover:bg-brand-teal group-hover:text-white">
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                          Explore {m.label}
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Controls */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <p className="tabular-nums text-white/70" aria-live="polite">
                  <span className="font-display text-[26px] text-white">{pad(index + 1)}</span>
                  <span className="mx-1 text-white/40">/</span>
                  {pad(tourMarkets.length)}
                </p>
                <div className="ax-tour-progress h-[2px] min-w-[6rem] flex-1 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
                  {!reduced && (
                    <span
                      key={`${index}-${paused ? 'p' : 'r'}`}
                      style={{ animationDuration: `${dwell}ms`, animationPlayState: canAuto ? 'running' : 'paused' }}
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => goTo(index - 1)}
                    aria-label="Previous market"
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-brand-green hover:text-brand-green"
                  >
                    <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? 'Resume automatic tour' : 'Pause automatic tour'}
                    aria-pressed={paused}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-brand-green hover:text-brand-green"
                  >
                    {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(index + 1)}
                    aria-label="Next market"
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-brand-green hover:text-brand-green"
                  >
                    <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                  </button>
                </div>
              </div>
              <p className="mt-3 min-h-[1.5rem] text-[13px] leading-relaxed text-white/60" aria-live="polite">
                {market.note}
              </p>
            </div>
          </div>

          {/* Destination strip */}
          <div className="pointer-events-auto relative mt-10">
            <div className="absolute inset-x-0 top-[21px] h-px bg-white/15" aria-hidden="true" />
            <div
              className="absolute top-[21px] h-px bg-gradient-to-r from-brand-blue to-brand-teal transition-all duration-500 ease-reveal motion-reduce:transition-none"
              style={{ width: `${tourMarkets.length > 1 ? (index / (tourMarkets.length - 1)) * 100 : 0}%` }}
              aria-hidden="true"
            />
            <ol className="relative flex justify-between gap-1" aria-label="Destination stops">
              {tourMarkets.map((m, i) => (
                <li key={m.id} className={cn('min-w-0 flex flex-col items-center', i === 0 && 'items-start', i === tourMarkets.length - 1 && 'items-end')}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === index ? 'true' : undefined}
                    className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-start gap-2 px-1 pt-1"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-[11px] w-[11px] shrink-0 rounded-full border-2 transition-all duration-500',
                        i <= index ? 'border-brand-green bg-brand-teal' : 'border-white/50 bg-transparent',
                        i === index && 'scale-150 shadow-[0_0_14px_rgba(14,155,120,.8)]',
                      )}
                    />
                    <span className={cn('max-w-full truncate text-[11px] font-bold uppercase tracking-[0.14em]', i === index ? 'text-[#7FD1AE]' : 'text-white/60')}>
                      {m.label}
                    </span>
                    <span className="text-[11px] tabular-nums text-white/40">
                      {m.cities.length ? `${m.cities.length} cities` : 'On enquiry'}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
