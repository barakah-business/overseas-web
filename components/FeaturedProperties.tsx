'use client';

import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, BadgeCheck, Info, X } from 'lucide-react';
import Image from 'next/image';
import { PropertyGridSkeleton } from './LoadingPrimitives';
import { availableMarkets, markets } from '@/data/markets';
import { properties, type PropertyOpportunity } from '@/data/properties';
import { brandConfig } from '@/config/brand';
import { cn } from '@/lib/utils';

// Runs before paint on the client (skeleton without flash); on the server
// and with JS disabled the real cards render, so content is never hidden.
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function formatVerified(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function PropertyCard({ property, index }: { property: PropertyOpportunity; index: number }) {
  return (
    <article
      className="ax-prop-card group flex flex-col overflow-hidden rounded-[14px] border border-[var(--line-soft)] bg-paper shadow-[0_2px_18px_rgba(11,31,42,.05)] transition-shadow duration-500 hover:shadow-[0_18px_44px_rgba(11,31,42,.14)]"
      style={{ '--i': index } as React.CSSProperties}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-card" data-cursor="View">
        <Image
          src={property.images[0]}
          alt={property.name}
          fill
          sizes="(max-width:768px) 100vw, (max-width:1024px) 50vw, 33vw"
          className="object-cover transition-all duration-[1400ms] ease-reveal group-hover:scale-[1.06] group-hover:opacity-0"
        />
        <Image
          src={property.images[1]}
          alt=""
          fill
          sizes="(max-width:768px) 100vw, (max-width:1024px) 50vw, 33vw"
          className="absolute inset-0 scale-[1.08] object-cover opacity-0 transition-all duration-[1400ms] ease-reveal group-hover:scale-[1.06] group-hover:opacity-100"
        />
        <span className="ax-status-chip absolute start-3 top-3 bg-paper/92 text-ink backdrop-blur-sm">
          {property.status}
        </span>
        <span className="ax-prop-arrow absolute bottom-3 end-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-black/25 text-white backdrop-blur-sm" aria-hidden="true">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-teal">
          {property.city} · {property.country}
        </p>
        <h3 className="mt-2 font-display text-[24px] font-light leading-[1.15] text-ink">{property.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-2">{property.summary}</p>

        <dl className="mt-4 space-y-1.5 border-t border-[var(--line-soft)] pt-3.5 text-[13px]">
          <div className="flex justify-between gap-4">
            <dt className="uppercase tracking-[0.1em] text-ink-2/80">Type</dt>
            <dd className="text-end font-medium text-ink">{property.propertyType}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="uppercase tracking-[0.1em] text-ink-2/80">Units</dt>
            <dd className="text-end font-medium text-ink">{property.unitTypes}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 pt-1">
            <dt className="uppercase tracking-[0.1em] text-ink-2/80">Guide price</dt>
            <dd className="text-end font-display text-[19px] font-medium text-brand-blue-deep">
              {property.priceOnRequest ? 'Price on request' : property.verifiedPriceLabel}
            </dd>
          </div>
        </dl>

        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="h-3.5 w-3.5 text-brand-teal" aria-hidden="true" />
            {property.lastVerifiedAt ? `Last verified ${formatVerified(property.lastVerifiedAt)}` : 'Verification pending'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
            Subject to confirmation
          </span>
        </p>

        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <a
            href={`#property-${property.id}`}
            onClick={(e) => e.preventDefault()}
            className="ax-btn ax-btn-outline !h-11 !px-5 flex-1"
            aria-label={`View ${property.name}`}
          >
            View Property
          </a>
          <button
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent('ax:open-inquiry', { detail: { projectName: property.name, subject: 'Sales' } }),
              )
            }
            className="ax-btn ax-btn-teal !h-11 !px-5 flex-1"
          >
            Enquire Now
          </button>
        </div>
      </div>
    </article>
  );
}

/**
 * Featured Property Opportunities.
 * CMS-shaped cards (typed records in data/properties.ts): status chip,
 * city/country, type + unit mix, "Price on request" unless a verified
 * price exists, verification line and the confirmation microcopy.
 * Shows skeleton cards while loading and a factual empty state.
 */
export default function FeaturedProperties() {
  const [loading, setLoading] = useState(false);
  const [marketFilter, setMarketFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState<string | null>(null);

  useIsomorphicLayoutEffect(() => {
    setLoading(true);
    const id = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(id);
  }, []);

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
  }, []);

  const filtered = useMemo(
    () =>
      properties.filter(
        (p) =>
          (marketFilter === 'all' || p.marketId === marketFilter) &&
          (!stageFilter || p.status === stageFilter),
      ),
    [marketFilter, stageFilter],
  );

  const marketTabs = [
    { id: 'all', label: 'All destinations' },
    ...availableMarkets.map((m) => ({ id: m.id, label: m.label })),
  ];

  const clearFilters = () => {
    setMarketFilter('all');
    setStageFilter(null);
  };

  return (
    <section id="properties" className="scroll-mt-24 border-y border-[var(--line-soft)] bg-paper-2 py-24 md:py-32" aria-labelledby="featured-title">
      <div className="ax-container">
        <div className="grid items-end gap-8 lg:grid-cols-2">
          <div>
            <p data-reveal className="ax-eyebrow text-brand-blue-deep">Selected for your consideration</p>
            <h2 id="featured-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
              Featured Property <em className="italic text-brand-teal">Opportunities</em>
            </h2>
          </div>
          <div data-reveal>
            <p className="max-w-md leading-relaxed text-ink-2 lg:ms-auto">
              A selection of opportunities currently being discussed with buyers through partner coverage.
              Details are provided for guidance and confirmed before any next step.
            </p>
            <div className="mt-5 lg:text-end">
              <button onClick={clearFilters} className="group inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-blue-deep">
                <span className="link-line">View all properties</span>
                <ArrowRight className="h-4 w-4 text-brand-teal transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-10 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter opportunities by destination">
          {marketTabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={marketFilter === t.id}
              onClick={() => setMarketFilter(t.id)}
              className={cn(
                'ax-prop-filter-pill rounded-full border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-all',
                marketFilter === t.id
                  ? 'is-active border-ink'
                  : 'border-[var(--line)] bg-transparent text-ink-2 hover:border-brand-teal hover:text-brand-blue-deep',
              )}
            >
              {t.label}
            </button>
          ))}
          {markets
            .filter((m) => m.status === 'coming-soon')
            .map((m) => (
              <span
                key={m.id}
                aria-disabled="true"
                title={`${m.label} — coming soon`}
                className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-dashed border-[var(--line)] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-2/60"
              >
                {m.label}
                <span className="ax-coming-badge">Coming soon</span>
              </span>
            ))}
          {stageFilter && (
            <button
              onClick={() => setStageFilter(null)}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white"
              aria-label={`Clear stage filter ${stageFilter}`}
            >
              {stageFilter} <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Body: loading → empty → grid */}
        <div className="mt-10" aria-busy={loading}>
          {loading ? (
            <PropertyGridSkeleton count={3} />
          ) : filtered.length === 0 ? (
            <div className="rounded-[14px] border border-dashed border-[var(--line)] bg-paper px-6 py-16 text-center">
              <p className="font-display text-[26px] font-light text-ink">No opportunities match this filter right now.</p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-2">
                Availability changes frequently. Tell an advisor what you are looking for and we will confirm
                what is currently possible — with no obligation.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))}
                  className="ax-btn ax-btn-primary !h-12"
                >
                  Speak to an Advisor
                </button>
                <button onClick={clearFilters} className="ax-btn ax-btn-outline !h-12">
                  Clear filters
                </button>
              </div>
            </div>
          ) : (
            <div key={`${marketFilter}-${stageFilter ?? 'all'}`} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <PropertyCard key={p.id} property={p} index={i} />
              ))}
            </div>
          )}
        </div>

        <p className="mt-10 max-w-4xl text-[11px] leading-relaxed text-ink-2">
          <Info className="me-1.5 inline h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
          {brandConfig.disclaimer}
        </p>
      </div>
    </section>
  );
}
