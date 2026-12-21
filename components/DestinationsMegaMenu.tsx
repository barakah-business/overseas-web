'use client';

import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { markets, marketById } from '@/data/markets';
import { featuredProperties, propertiesByMarket, type PropertyOpportunity } from '@/data/properties';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

/**
 * Destinations mega-menu (layout/interaction unchanged from the previous
 * build). Left: "Explore Markets" rows (Greece = Coming soon badge, no
 * counts) + stage chips. Right: stacked panels — Featured properties by
 * default, crossfading per market on hover/focus.
 */
export default function DestinationsMegaMenu({ onNavigate }: { onNavigate?: () => void }) {
  const [active, setActive] = useState<string>('featured');

  const cardsFor = (id: string): PropertyOpportunity[] =>
    id === 'featured' ? featuredProperties.slice(0, 3) : propertiesByMarket(id).slice(0, 3);

  const selectMarket = (id: string) => {
    setActive(id);
    onNavigate?.();
    window.dispatchEvent(new CustomEvent('ax:filter-market', { detail: id }));
  };

  const renderPanel = (id: string, title: string, subtitle: string, comingSoon = false) => {
    const cards = cardsFor(id);
    const market = id !== 'featured' ? marketById(id) : undefined;
    const isActive = active === id;
    return (
      <div key={id} className={cn('ax-mega-panel', isActive && 'is-active')} aria-hidden={!isActive}>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-[28px] font-light leading-none text-ink">{title}</h3>
            <p className="mt-1.5 max-w-md text-sm text-ink-2">{subtitle}</p>
          </div>
          {!comingSoon && (
            <a
              href="#properties"
              onClick={onNavigate}
              tabIndex={isActive ? 0 : -1}
              className="group inline-flex shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-blue-deep"
            >
              View all properties
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
            </a>
          )}
        </div>

        {comingSoon ? (
          <div className="ax-mega-card rounded-[14px] border border-dashed border-[var(--line)] bg-paper-2 p-6" style={{ '--i': 0 } as React.CSSProperties}>
            <span className="ax-coming-badge">Coming soon</span>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-2">
              Greece coverage is being established. No Greek cities or listings are published yet —
              speak to an advisor to register interest.
            </p>
            <button
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent('ax:open-inquiry', { detail: { subject: 'Sales', projectName: 'Greece — register interest' } }),
                )
              }
              tabIndex={isActive ? 0 : -1}
              className="ax-btn ax-btn-teal mt-6 !h-11"
            >
              Register interest
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4">
            {cards.map((p, i) => (
              <a
                key={p.id}
                href="#properties"
                onClick={() => selectMarket(p.marketId)}
                tabIndex={isActive ? 0 : -1}
                data-cursor="View"
                className="ax-mega-card group block"
                style={{ '--i': i } as React.CSSProperties}
              >
                <span className="relative block aspect-video overflow-hidden rounded-[10px] bg-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-1000 ease-reveal group-hover:scale-105"
                  />
                  <span
                    className={cn(
                      'absolute start-2.5 top-2.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em]',
                      p.stage === 'New Launches' ? 'bg-brand-blue text-white' : 'bg-paper/92 text-ink backdrop-blur-sm',
                    )}
                  >
                    {p.stage}
                  </span>
                </span>
                <span className="mt-2.5 block font-display text-[19px] leading-tight text-ink group-hover:text-brand-blue-deep">
                  {p.title}
                </span>
                <span className="mt-0.5 block text-[11px] uppercase tracking-[0.14em] text-ink-2">
                  {p.city} · {p.country}
                </span>
                <span className="mt-1 block text-xs font-semibold text-brand-blue-deep">Price on request</span>
              </a>
            ))}
            <button
              onClick={() => market && selectMarket(market.id)}
              tabIndex={isActive ? 0 : -1}
              data-cursor="View"
              className="ax-mega-card group flex aspect-video flex-col items-start justify-between rounded-[10px] bg-night p-4 text-start text-paper transition-colors hover:bg-night-2"
              style={{ '--i': cards.length } as React.CSSProperties}
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7fd1ae]">Open the list</span>
              <span className="font-display text-[20px] leading-tight">
                {market ? `All ${market.label} opportunities` : 'All featured opportunities'}
                <ArrowUpRight className="ms-1.5 inline h-4 w-4 text-brand-green transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="ax-mega absolute inset-x-0 top-full hidden lg:block" style={{ animation: 'ax-mega-in .5s cubic-bezier(.22,1,.36,1)' }}>
      <div className="ax-container grid grid-cols-12 gap-10 py-9">
        {/* Left: markets + stages */}
        <div className="col-span-3">
          <p className="text-[11px] font-bold uppercase tracking-eyebrow text-brand-blue-deep">Explore Markets</p>
          <ul className="mt-3">
            {markets.map((m) => (
              <li key={m.id} className="border-b border-[var(--line-soft)]">
                <button
                  onMouseEnter={() => setActive(m.id)}
                  onFocus={() => setActive(m.id)}
                  onClick={() => selectMarket(m.id)}
                  aria-current={active === m.id}
                  className={cn('ax-mega-market', active === m.id && 'is-active')}
                >
                  <span>
                    <span className="block font-display text-[24px] font-light leading-tight">{m.label}</span>
                    <span className="mt-0.5 block max-w-[240px] truncate text-xs text-ink-2">
                      {m.status === 'coming-soon' ? 'Coming soon' : m.cities.join(' · ')}
                    </span>
                  </span>
                  {m.status === 'coming-soon' ? (
                    <span className="ax-coming-badge">Coming soon</span>
                  ) : (
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-teal" />
                  )}
                </button>
              </li>
            ))}
          </ul>
          <button
            onMouseEnter={() => setActive('featured')}
            onFocus={() => setActive('featured')}
            className={cn(
              'mt-4 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors',
              active === 'featured' ? 'text-brand-blue-deep' : 'text-ink-2 hover:text-brand-blue-deep',
            )}
          >
            ← Featured properties
          </button>
        </div>

        <div className="col-span-2">
          <p className="text-[11px] font-bold uppercase tracking-eyebrow text-brand-blue-deep">Property stage</p>
          <div className="mt-4 flex flex-col items-start gap-2.5">
            {siteConfig.stages.map((s) => (
              <a
                key={s}
                href="#properties"
                onClick={() => {
                  onNavigate?.();
                  window.dispatchEvent(new CustomEvent('ax:filter-stage', { detail: s }));
                }}
                className="ax-stage-chip"
              >
                {s}
              </a>
            ))}
          </div>
        </div>

        {/* Right: stacked panels */}
        <div className="relative col-span-7">
          {renderPanel('featured', 'Featured properties', 'Selected for your consideration — details subject to confirmation.')}
          {markets.map((m) => renderPanel(m.id, m.label, m.summary, m.status === 'coming-soon'))}
        </div>
      </div>
    </div>
  );
}
