'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, BadgeCheck, X } from 'lucide-react';
import Image from 'next/image';
import type { Market, PropertyOpportunity } from '@/lib/siteTypes';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

type Span = 'big' | 'wide' | 'normal';

function BentoCard({
  project,
  span,
  index,
}: {
  project: PropertyOpportunity;
  span: Span;
  index: number;
}) {
  const big = span === 'big';
  const verifiedLabel = project.lastVerifiedAt
    ? `Availability confirmed ${new Date(project.lastVerifiedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`
    : 'Verification pending · Subject to confirmation';
  return (
    <article
      className={cn(
        'ax-bento-card group relative overflow-hidden bg-night text-[#f7f5f0]',
        span === 'big' && 'md:col-span-2 md:row-span-2',
        span === 'wide' && 'md:col-span-2',
      )}
      style={{ '--i': index } as React.CSSProperties}
      data-cursor="View"
    >
      <Image
        src={project.images[0]}
        alt={project.title}
        fill
        sizes={big ? '(min-width:768px) 50vw, 84vw' : '(min-width:768px) 25vw, 84vw'}
        className="object-cover transition-all duration-[1400ms] ease-reveal group-hover:scale-[1.06] group-hover:opacity-0"
      />
      <Image
        src={project.images[1]}
        alt=""
        fill
        sizes={big ? '(min-width:768px) 50vw, 84vw' : '(min-width:768px) 25vw, 84vw'}
        className="absolute inset-0 scale-[1.08] object-cover opacity-0 transition-all duration-[1400ms] ease-reveal group-hover:scale-[1.06] group-hover:opacity-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F2A]/85 via-black/18 to-black/12" aria-hidden="true" />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
        <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
          {project.country}
        </span>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em]',
            project.stage === 'New Launches'
              ? 'bg-brand-blue text-white'
              : 'bg-black/55 text-white backdrop-blur-md',
          )}
        >
          {project.stage}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7FD1AE]">
          {project.city} · {project.country}
        </p>
        <h3 className={cn('mt-1 font-display font-light leading-tight', big ? 'text-[clamp(1.9rem,3vw,2.9rem)]' : 'text-[24px]')}>
          {project.title}
        </h3>
        <p className={cn('ax-card-tagline max-w-md text-sm leading-relaxed text-white/75', big && 'is-always')}>
          {project.summary}
        </p>
        <div className="mt-3 flex items-end justify-between gap-3 border-t border-white/20 pt-3">
          <div className="text-xs leading-relaxed text-white/70">
            <p>
              <span className="font-semibold uppercase tracking-[0.12em] text-white/50">Type · </span>
              {project.propertyType}
              <span className="text-white/50"> · {project.unitMix}</span>
            </p>
            <p className="mt-1 font-display text-[17px] text-white">
              {project.priceFrom ? `${project.currency ?? ''} ${project.priceFrom.toLocaleString('en-GB')}` : 'Price on request'}
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-white/60">
              <BadgeCheck className="h-3.5 w-3.5 text-brand-green" aria-hidden="true" />
              {verifiedLabel}
            </p>
          </div>
          <span className="ax-bento-arrow hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 text-white md:flex" aria-hidden="true">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
      <a href={`/properties/${project.slug}`} className="absolute inset-0" aria-label={`View ${project.title}`}>
        <span className="sr-only">View {project.title}</span>
      </a>
    </article>
  );
}

/**
 * Property opportunities bento grid. Layout/animation unchanged;
 * filters are now lifecycle stages (+ market events from hero/globe/
 * mega-menu). First visible card is big (2×2, summary always shown);
 * <768px becomes a scroll-snap carousel with dots.
 */
export default function FootprintBento({ markets, properties }: { markets: Market[]; properties: PropertyOpportunity[] }) {
  const marketById = (id: string) => markets.find((m) => m.id === id);
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [marketFilter, setMarketFilter] = useState('all');
  const [mobileIndex, setMobileIndex] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMarket = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (id && markets.some((m) => m.id === id)) setMarketFilter(id);
    };
    const onStage = (e: Event) => {
      const stage = (e as CustomEvent<string>).detail;
      if (stage) setStageFilter(stage);
    };
    window.addEventListener('ax:filter-market', onMarket);
    window.addEventListener('ax:filter-stage', onStage);
    return () => {
      window.removeEventListener('ax:filter-market', onMarket);
      window.removeEventListener('ax:filter-stage', onStage);
    };
  }, [markets]);

  const filtered = useMemo(
    () =>
      properties.filter(
        (p) =>
          (marketFilter === 'all' || p.marketId === marketFilter) &&
          (stageFilter === 'all' || p.stage === stageFilter),
      ),
    [marketFilter, stageFilter, properties],
  );
  const desktopProjects = filtered.slice(0, 3);
  const spans: Span[] = desktopProjects.map((_, i) => (i === 0 ? 'big' : i === 1 ? 'wide' : 'normal'));
  const activeMarket = marketFilter !== 'all' ? marketById(marketFilter) : undefined;

  const clearStage = () => setStageFilter('all');
  const clearAll = () => {
    setStageFilter('all');
    setMarketFilter('all');
  };

  useEffect(() => {
    gridRef.current?.scrollTo({ left: 0 });
    setMobileIndex(0);
  }, [stageFilter, marketFilter]);

  const onMobileScroll = () => {
    const el = gridRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(':scope > *');
    if (!card) return;
    const step = card.offsetWidth + 14;
    setMobileIndex(Math.min(Math.round(el.scrollLeft / step), filtered.length));
  };

  const tabs = [
    { slug: 'all', label: 'All Properties' },
    ...siteConfig.stages.map((s) => ({ slug: s, label: s })),
  ];

  return (
    <section id="properties" className="scroll-mt-24 bg-paper-2 py-24 md:py-32" aria-labelledby="bento-title">
      <div className="ax-container">
        <div className="grid items-end gap-8 lg:grid-cols-2">
          <div>
            <p data-reveal className="ax-eyebrow text-brand-blue-deep">RESIDENTIAL · LUXURY · COMMERCIAL · INVESTMENT</p>
            <h2 id="bento-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
              Explore Our <em className="italic text-brand-teal">Property Portfolio</em>
            </h2>
          </div>
          <div data-reveal>
            <p className="max-w-md leading-relaxed text-ink-2 lg:ms-auto">
              Browse properties by destination, location, category and project status. Each listing provides the available property information and a direct route to request current pricing, availability and supporting documents.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 lg:justify-end" role="tablist" aria-label="Filter opportunities by stage">
              {tabs.map((t) => (
                <button
                  key={t.slug}
                  role="tab"
                  aria-selected={stageFilter === t.slug}
                  onClick={() => setStageFilter(t.slug)}
                  className={cn(
                    'inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-all',
                    stageFilter === t.slug
                      ? 'border-ink bg-ink text-paper'
                      : 'border-[var(--line)] bg-transparent text-ink-2 hover:border-brand-teal hover:text-ink',
                  )}
                >
                  {t.label}
                </button>
              ))}
              {activeMarket && (
                <button
                  onClick={() => setMarketFilter('all')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white"
                  aria-label={`Clear destination filter ${activeMarket.label}`}
                >
                  {activeMarket.label} <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div key={`${stageFilter}-${marketFilter}`} ref={gridRef} onScroll={onMobileScroll} className="ax-bento-grid mt-12" aria-label="Property opportunities">
          {desktopProjects.map((p, i) => (
            <BentoCard key={p.id} project={p} span={spans[i]} index={i} />
          ))}
          {/* View-all tile — last cell */}
          <button
            onClick={clearAll}
            className="ax-bento-card ax-tile-pattern group relative flex flex-col justify-between overflow-hidden p-6 text-start text-paper md:col-span-2"
            style={{ '--i': desktopProjects.length } as React.CSSProperties}
            data-cursor="View"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7FD1AE]">All opportunities</span>
            <span>
              <span className="block font-display text-[clamp(1.8rem,3vw,2.6rem)] font-light leading-tight">
                {activeMarket ? `Opportunities in ${activeMarket.label}` : 'Every market, every stage'}
              </span>
              <span className="mt-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7FD1AE]">
                View all properties
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
              </span>
            </span>
          </button>
        </div>

        {filtered.length === 0 && (
          <div className="mt-12 rounded-[14px] border border-dashed border-[var(--line)] bg-paper px-6 py-14 text-center">
            <p className="font-display text-[26px] font-light text-ink">No opportunities match this filter right now.</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-2">
              Availability changes frequently. Tell an advisor what you are looking for and we will confirm
              what is currently possible.
            </p>
            <button onClick={clearAll} className="ax-btn ax-btn-outline mt-7 !h-12">
              Clear filters
            </button>
          </div>
        )}

        {/* Mobile dots */}
        <div className="ax-bento-dots mt-5 items-center justify-center gap-2" aria-hidden="true">
          {filtered.map((p, i) => (
            <span
              key={p.id}
              className={cn(
                'h-2 rounded-full transition-all duration-500',
                i === mobileIndex ? 'w-7 bg-brand-teal' : 'w-2 bg-ink/25',
              )}
            />
          ))}
        </div>
        <p className="mt-4 text-xs uppercase tracking-[0.14em] text-ink-2" aria-live="polite">
          Showing {desktopProjects.length} of {filtered.length} opportunities
          {stageFilter !== 'all' ? ` · ${stageFilter}` : ''}
          {activeMarket ? ` · ${activeMarket.label}` : ''}
        </p>
        <p className="mt-3 max-w-4xl text-[11px] leading-relaxed text-ink-2">{siteConfig.brand.disclaimer}</p>
      </div>
    </section>
  );
}
