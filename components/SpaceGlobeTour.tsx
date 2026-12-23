'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import Image from 'next/image';
import type { Market, PropertyOpportunity } from '@/lib/siteTypes';
import { siteConfig } from '@/config/site';
import type { GlobeApi } from './globe';
import { cn } from '@/lib/utils';

/**
 * Destinations ("Around the region") — redesigned 2026-12-23.
 * Structure borrowed from the reference pattern (country tabs with counts →
 * globe turns to the country → detail card), with our own branding/copy/data:
 *   - Country tabs (server-rendered buttons with real active-property counts)
 *     always work, even if WebGL fails.
 *   - The three.js globe sits in its own contained panel beside the card.
 *     It NEVER rotates on its own: no idle spin, no auto-tour. It turns only
 *     when the user selects a country tab or clicks a marker (api.focus).
 *   - The country card shows the market image, property count, its cities,
 *     its properties, and an Explore link.
 * Dragging the globe (mouse/touch) rotates it; touch-action: pan-y on the
 * canvas keeps vertical page scroll working over it on mobile.
 * Figures derive only from supplied CMS data — no counts are invented.
 * Greece is a coming-soon tab (0 properties, no cities, no Explore link).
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
  const mountRef = useRef<HTMLDivElement>(null);
  const globeApiRef = useRef<GlobeApi | null>(null);
  const [index, setIndex] = useState(0);
  const [globeFailed, setGlobeFailed] = useState(false);

  const market = tourMarkets[index];
  const reduced = useMemo(() => prefersReducedMotionSafe(), []);

  const countFor = useCallback(
    (m: Market) => properties.filter((p) => p.marketId === m.id).length,
    [properties],
  );

  const select = useCallback(
    (i: number, focusGlobe = true) => {
      const m = tourMarkets[i];
      if (!m) return;
      setIndex(i);
      const api = globeApiRef.current;
      if (api && focusGlobe) {
        api.setActive(m.id === 'dubai' ? 'uae' : m.id);
        api.focus(m.lat, m.lng, reduced ? 0 : 1200);
      }
    },
    [tourMarkets, reduced],
  );

  /* Globe: mounted once; drag-rotatable by the user, never auto-rotated.
     On any WebGL/texture failure the tabs + card still work (panel shows a
     gradient placeholder) — the section never depends on the canvas. */
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !siteConfig.features.globe || globeMarkets.length === 0) {
      setGlobeFailed(true);
      return;
    }
    let disposed = false;
    let api: GlobeApi | null = null;
    import('./globe')
      .then(({ createGlobe }) => {
        if (disposed || !mount.isConnected) return;
        api = createGlobe(
          mount,
          globeMarkets.map((m) => ({ id: m.id, label: m.label, lat: m.lat, lng: m.lng })),
          (id) => {
            const gi = globeMarkets.findIndex((m) => m.id === id);
            const ti = tourMarkets.findIndex((m) => m.id === id);
            if (ti >= 0) select(ti, false);
            if (gi >= 0 && tourMarkets[ti]) {
              /* Marker click: user action — the marker is already facing the
                 camera, so just highlight it (no camera move needed). */
              api?.setActive(id);
            }
          },
        );
        globeApiRef.current = api;
        const first = tourMarkets[0];
        if (first) api.setActive(first.id === 'dubai' ? 'uae' : first.id);
      })
      .catch(() => {
        if (!disposed) setGlobeFailed(true);
      });
    return () => {
      disposed = true;
      api?.dispose();
      globeApiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!market) return null;

  const marketProperties = properties.filter((p) => p.marketId === market.id);
  const isComingSoon = market.status === 'coming-soon';

  return (
    <section id="region" className="ax-globe-section relative overflow-hidden" aria-labelledby="globe-title">
      <span id="destinations" className="absolute -top-24" aria-hidden="true" />
      <div className="ax-container relative z-10 w-full py-16 lg:py-24">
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
          destination. Select a country to turn the globe to it.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Country tabs + detail card */}
          <div className="min-w-0 lg:col-span-4">
            <div
              role="tablist"
              aria-label="Destination markets"
              className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
              onKeyDown={(e) => {
                if (e.key !== 'ArrowDown' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowLeft') return;
                e.preventDefault();
                const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
                const next = (index + dir + tourMarkets.length) % tourMarkets.length;
                select(next);
                document.getElementById(`globe-tab-${tourMarkets[next]?.id}`)?.focus();
              }}
            >
              {tourMarkets.map((m, i) => {
                const count = countFor(m);
                const active = i === index;
                return (
                  <button
                    key={m.id}
                    id={`globe-tab-${m.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls="globe-panel"
                    onClick={() => select(i)}
                    className={cn(
                      'flex min-h-[48px] shrink-0 items-center justify-between gap-3 rounded-full border px-4 py-2 text-left transition-colors lg:w-full lg:rounded-[14px] lg:px-5 lg:py-3.5',
                      active
                        ? 'border-brand-green bg-white/10 text-white'
                        : 'border-white/20 bg-transparent text-white/70 hover:border-white/50 hover:text-white',
                    )}
                  >
                    <span className="whitespace-nowrap text-[12px] font-bold uppercase tracking-[0.14em] lg:text-[13px]">
                      {m.label}
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums',
                        active ? 'bg-brand-teal text-white' : 'bg-white/10 text-white/60',
                      )}
                    >
                      {m.status === 'coming-soon' ? 'Coming soon' : `${count} ${count === 1 ? 'property' : 'properties'}`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Country card */}
            <div
              role="tabpanel"
              id="globe-panel"
              aria-label={`${market.label} details`}
              className="mt-5 overflow-hidden rounded-[18px] border border-white/12 bg-white/[0.04] backdrop-blur-md"
            >
              <div className="relative aspect-[16/9] w-full">
                {market.heroImage ? (
                  <Image src={market.heroImage} alt={market.label} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
                ) : null}
                <span className="absolute bottom-3 right-3 rounded-full bg-[#060f16]/85 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white tabular-nums">
                  {isComingSoon ? 'Coming soon' : `${marketProperties.length} ${marketProperties.length === 1 ? 'property' : 'properties'}`}
                </span>
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7FD1AE]">{market.panelEyebrow}</p>
                <h3 className="mt-2 font-display text-[30px] font-light leading-[1.05]">{market.label}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-white/70">{market.panelCopy}</p>

                {market.cities.length > 0 ? (
                  <div className="mt-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">Cities</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {market.cities.map((c) => (
                        <li key={c} className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[12px] text-white/75">
                          <MapPin className="h-3 w-3 text-[#7FD1AE]" aria-hidden="true" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {!isComingSoon && marketProperties.length > 0 ? (
                  <div className="mt-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">Properties</p>
                    <ul className="mt-2 space-y-1.5">
                      {marketProperties.slice(0, 4).map((p) => (
                        <li key={p.id}>
                          <a href={`/properties/${p.slug}`} className="group flex min-h-[36px] items-center justify-between gap-2 text-[14px] text-white/85">
                            <span className="min-w-0">
                              <span className="block truncate font-medium group-hover:text-[#7FD1AE]">{p.title}</span>
                              <span className="block text-[12px] text-white/50">{p.city}{p.district ? ` · ${p.district}` : ''}</span>
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-white/40 group-hover:text-[#7FD1AE]" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                    {marketProperties.length > 4 ? (
                      <p className="mt-2 text-[12px] text-white/50">+ {marketProperties.length - 4} more in {market.label}</p>
                    ) : null}
                  </div>
                ) : null}

                {isComingSoon ? (
                  <p className="mt-5 text-[12px] leading-relaxed text-white/55" aria-live="polite">
                    {market.note}
                  </p>
                ) : (
                  <a
                    href={`/destinations/${market.slug}`}
                    className="group mt-6 inline-flex min-h-[44px] items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7FD1AE]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-green/60 transition-all group-hover:bg-brand-teal group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                    Explore {market.label}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Globe panel */}
          <div className="min-w-0 lg:col-span-8">
            <div className="relative h-[68vw] max-h-[430px] min-h-[300px] overflow-hidden rounded-[18px] border border-white/12 lg:h-full lg:max-h-none lg:min-h-[560px]">
              <div
                ref={mountRef}
                data-globe
                className="ax-globe-panel absolute inset-0"
                {...(globeFailed ? { 'aria-label': 'Globe unavailable — choose a country from the list.' } : { 'aria-hidden': 'true' as const })}
              />
              {globeFailed ? (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
                  <p className="max-w-xs text-sm leading-relaxed text-white/60">
                    The interactive globe isn’t available here — every country and its properties are in the list.
                  </p>
                </div>
              ) : (
                <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#060f16]/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">
                  Drag to rotate
                </p>
              )}
            </div>
            <p className="mt-3 min-h-[1.5rem] text-[13px] leading-relaxed text-white/55" aria-live="polite">
              {market.note}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function prefersReducedMotionSafe(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
