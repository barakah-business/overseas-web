'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import type { Market, PropertyOpportunity } from '@/lib/siteTypes';
import { cn } from '@/lib/utils';

const Globe = dynamic(() => import('./Globe'), { ssr: false, loading: () => null });

const ONGOING_STAGES = new Set(['New Launches', 'Off-Plan', 'Under Development']);
const COMPLETED_STAGES = new Set(['Ready to Move', 'Completed']);
const SLIDE_MS = 6000;
/** Framing centre: midway across our four markets (UK → UAE cluster). */
const FRAME = { lat: 42, lng: 30 };

/**
 * Our Destinations / Global Presence (2026-12-24, client reference layout):
 * full-bleed dark section, large framed globe right (all market markers +
 * labels in frame, glowing hub arcs), country card left (market image with
 * count chip, featured property title, tagline, per-country
 * Projects / In Progress / Completed stats, Explore link), counter +
 * progress + prev/pause/next controls, and a stops timeline along the
 * bottom. Structure mirrors the reference; all copy, data and branding are
 * ours. Data derives from existing CMS loaders passed as props — counts
 * computed at render, ongoing/completed from property stages (Resale in
 * total only). Hub = most-projects country, silent (no HQ claim).
 * Globe is drag-rotatable but NEVER auto-rotates; the card auto-advances
 * every 6s (pause button / hover / focus; off for reduced motion).
 * The country list/timeline is the accessible source of truth; the canvas
 * is aria-hidden. Globe module is code-split (next/dynamic).
 */
export default function GlobalPresence({ markets, properties }: { markets: Market[]; properties: PropertyOpportunity[] }) {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPause, setHoverPause] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [globeReady, setGlobeReady] = useState(false);
  const reducedRef = useRef(false);

  const rows = markets.map((m) => {
    const mine = properties.filter((p) => p.marketId === m.id);
    return {
      market: m,
      mine,
      total: mine.length,
      ongoing: mine.filter((p) => ONGOING_STAGES.has(p.stage)).length,
      completed: mine.filter((p) => COMPLETED_STAGES.has(p.stage)).length,
      featured: mine.find((p) => p.featured) ?? mine[0],
    };
  });
  const hubId = [...rows].sort((a, b) => b.total - a.total)[0]?.market.id;
  const points = rows.map((r) => ({
    id: r.market.id,
    label: r.market.label,
    count: r.total,
    lat: r.market.lat,
    lng: r.market.lng,
    hub: r.market.id === hubId,
  }));

  const market = rows[index]?.market;
  const row = rows[index];
  const paused = userPaused || hoverPause;

  useEffect(() => { reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }, []);

  const go = (i: number) => {
    setIndex(((i % rows.length) + rows.length) % rows.length);
    setCycle((c) => c + 1);
  };

  useEffect(() => {
    if (paused || reducedRef.current || rows.length < 2) return;
    const id = setTimeout(() => go(index + 1), SLIDE_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, index, rows.length]);

  if (!market || !row) return null;
  const featured = row.featured;

  return (
    <section
      id="global-presence"
      className="relative overflow-hidden bg-[#050d16] text-white"
      aria-labelledby="gp-title"
      onMouseEnter={() => setHoverPause(true)}
      onMouseLeave={() => setHoverPause(false)}
      onFocus={() => setHoverPause(true)}
      onBlur={() => setHoverPause(false)}
    >
      <span id="region" className="absolute -top-24" aria-hidden="true" />
      <span id="destinations" className="absolute -top-24" aria-hidden="true" />

      {/* Globe: full-height right on desktop, block on top for mobile. The
          globe itself never auto-rotates (paused always true); drag only. */}
      <div className="relative mt-16 h-[54vh] min-h-[320px] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:min-h-0 lg:w-[68%]">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/textures/earth-poster.jpg"
            alt=""
            aria-hidden="true"
            className={cn('absolute inset-0 h-full w-full object-cover transition-opacity duration-1000', globeReady ? 'opacity-0' : 'opacity-80')}
          />
          <Globe points={points} activeId={market.id} paused onMarkerClick={(id) => { const i = rows.findIndex((r) => r.market.id === id); if (i >= 0) go(i); }} onReady={() => setGlobeReady(true)} frame={FRAME} />
        </div>
        <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(to right, #050d16 0%, #050d16 34%, rgba(5,13,22,0.55) 55%, transparent 82%)' }} aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050d16] to-transparent lg:hidden" aria-hidden="true" />
      </div>

      {/* Vertical side label (desktop) */}
      <p className="absolute left-5 top-1/2 z-10 hidden text-[10px] font-bold uppercase tracking-[0.34em] text-white/35 min-[1440px]:block" style={{ writingMode: 'vertical-rl', transform: 'translateY(-50%) rotate(180deg)' }} aria-hidden="true">
        Overseas — Around the Region
      </p>

      <div className="ax-container relative z-10 pb-16 pt-10 lg:pb-24 lg:pt-24">
        <p data-reveal className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#7FD1AE]">Our Destinations</p>
        <h2 id="gp-title" data-reveal="clip" className="mt-3 max-w-xl font-display text-[34px] font-light leading-[1.12] text-white md:text-[42px]">
          Local Market Perspectives. <em className="italic text-[#7FD1AE]">International Access.</em>
        </h2>

        <div className="mt-8 max-w-[400px]">
          {/* Country card */}
          <div key={market.id} className="ax-globe-img-in motion-reduce:animate-none">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] lg:aspect-[16/9]">
              {market.heroImage ? (
                <Image src={market.heroImage} alt={market.label} fill sizes="(min-width:1024px) 400px, 100vw" className="object-cover" />
              ) : null}
              <span className="absolute bottom-3 left-3 rounded-full bg-[#060f16]/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white tabular-nums backdrop-blur-sm">
                {row.total} {row.total === 1 ? 'Project' : 'Projects'}
              </span>
            </div>

            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#7FD1AE]">{market.panelEyebrow}</p>
            <h3 className="mt-2 font-display text-[30px] font-light leading-[1.08] text-white">
              {featured ? featured.title : market.label}
            </h3>
            <p className="mt-2 text-[14px] italic leading-relaxed text-white/65 line-clamp-2">
              {featured ? featured.summary : market.panelCopy}
            </p>

            <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-white/10 pt-4" aria-label={`${market.label} project counts`}>
              {[
                { label: 'Projects', value: row.total },
                { label: 'In Progress', value: row.ongoing },
                { label: 'Completed', value: row.completed },
              ].map((s) => (
                <div key={s.label} className="min-w-0">
                  <dd className="font-display text-[24px] leading-none text-white tabular-nums">{s.value}</dd>
                  <dt className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white/45">{s.label}</dt>
                </div>
              ))}
            </dl>

            <a
              href={`/destinations/${market.slug}`}
              className="group mt-6 inline-flex min-h-[44px] items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/35 transition-colors group-hover:border-brand-green group-hover:text-brand-green">
                <ArrowUpRight className="h-4 w-4" />
              </span>
              Explore {market.label} Projects
            </a>
          </div>

          {/* Controls: counter + progress + prev/pause/next */}
          <div className="mt-7 flex items-center gap-4">
            <p className="whitespace-nowrap text-white/60 tabular-nums" aria-live="polite">
              <span className="font-display text-[20px] text-white">{String(index + 1).padStart(2, '0')}</span>
              <span className="mx-1 text-white/35">/</span>
              {String(rows.length).padStart(2, '0')}
            </p>
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
              <span
                key={`${index}-${cycle}-${paused ? 'p' : 'r'}`}
                className="gp-slide-progress block h-full w-full bg-gradient-to-r from-brand-blue to-brand-teal"
                style={{ animationPlayState: paused ? 'paused' : 'running' }}
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => go(index - 1)} aria-label="Previous market" className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-brand-green hover:text-brand-green">
                <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />
              </button>
              <button
                type="button"
                onClick={() => setUserPaused((v) => !v)}
                aria-label={userPaused ? 'Play automatic tour' : 'Pause automatic tour'}
                aria-pressed={userPaused}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-brand-green hover:text-brand-green"
              >
                {userPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => go(index + 1)} aria-label="Next market" className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-brand-green hover:text-brand-green">
                <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
              </button>
            </div>
          </div>

          <p className="mt-4 text-[12px] leading-relaxed text-white/45" aria-live="polite">{market.note}</p>
        </div>

        {/* Stops timeline */}
        <div className="relative mt-12 max-w-[720px] lg:mt-16">
          <div className="absolute inset-x-0 top-[5px] h-px bg-white/15" aria-hidden="true" />
          <div
            className="absolute left-0 top-[5px] h-px bg-gradient-to-r from-brand-blue to-brand-teal transition-all duration-500 ease-reveal motion-reduce:transition-none"
            style={{ width: `${rows.length > 1 ? (index / (rows.length - 1)) * 100 : 0}%` }}
            aria-hidden="true"
          />
          <ol className="relative flex justify-between gap-1" aria-label="Destination stops">
            {rows.map((r, i) => {
              const active = i === index;
              return (
                <li key={r.market.id} className={cn('flex min-w-0 flex-col items-start', i === rows.length - 1 && 'items-end text-right')}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={active ? 'true' : undefined}
                    aria-label={`Show ${r.market.label}`}
                    className="group flex min-h-[44px] flex-col items-start gap-1.5 pt-0 focus-visible:outline-2 focus-visible:outline-brand-green"
                  >
                    <span aria-hidden="true" className={cn('block h-[11px] w-[11px] rounded-full border-2 transition-all duration-300', active ? 'scale-125 border-brand-green bg-brand-teal shadow-[0_0_14px_rgba(14,155,120,.8)]' : 'border-white/40 bg-transparent group-hover:border-white/80')} />
                    <span className={cn('text-[11px] font-bold uppercase tracking-[0.14em]', active ? 'text-white' : 'text-white/55')}>{r.market.label}</span>
                    <span className="text-[10px] tabular-nums text-white/40">{r.market.cities.length ? `${r.market.cities.length} cities` : 'On enquiry'}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
