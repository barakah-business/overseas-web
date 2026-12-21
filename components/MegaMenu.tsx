'use client';

import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { markets, totalProjects, type Market } from '@/data/markets';
import { projects, projectsByCountry, type Project } from '@/data/projects';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

/**
 * Projects mega-menu. Left: Markets (count pills) + Stage chips.
 * Right: stacked panels (Featured default) crossfading per market.
 * Opens on hover/focus; the parent closes it after a 160ms grace period.
 */
export default function MegaMenu({ onNavigate }: { onNavigate?: () => void }) {
  const [active, setActive] = useState<string>('featured');
  const featured = projects.filter((p) => p.featured).slice(0, 3);

  const panelFor = (slug: string) =>
    slug === 'featured' ? featured : projectsByCountry(slug).slice(0, 3);

  const renderPanel = (slug: string, title: string, subtitle: string) => {
    const cards = panelFor(slug);
    const market: Market | undefined = markets.find((m) => m.slug === slug);
    const isActive = active === slug;
    return (
      <div key={slug} className={cn('ax-mega-panel', isActive && 'is-active')} aria-hidden={!isActive}>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-[28px] leading-none text-[#f5f2ec]">{title}</h3>
            <p className="mt-1.5 text-sm text-white/55">{subtitle}</p>
          </div>
          <a
            href="#projects"
            onClick={onNavigate}
            className="group inline-flex shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-light"
            tabIndex={isActive ? 0 : -1}
          >
            View all
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
          </a>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {cards.map((p: Project, i: number) => (
            <a
              key={p.id}
              href="#projects"
              onClick={onNavigate}
              data-cursor="View"
              tabIndex={isActive ? 0 : -1}
              className="ax-mega-card group block"
              style={{ '--i': i } as React.CSSProperties}
            >
              <span className="relative block aspect-video overflow-hidden bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-1000 ease-reveal group-hover:scale-105"
                />
                <span
                  className={cn(
                    'absolute start-2.5 top-2.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em]',
                    p.status === 'New launch' ? 'bg-gold text-[#221a0e]' : 'bg-black/70 text-white backdrop-blur-sm',
                  )}
                >
                  {p.status}
                </span>
              </span>
              <span className="mt-2.5 block font-display text-[19px] leading-tight text-[#f5f2ec] group-hover:text-gold-light">
                {p.name}
              </span>
              <span className="mt-0.5 block text-[11px] uppercase tracking-[0.14em] text-white/50">
                {p.location}
              </span>
            </a>
          ))}
          {/* Open-the-list dark card */}
          <a
            href="#projects"
            onClick={onNavigate}
            tabIndex={isActive ? 0 : -1}
            className="ax-mega-card group flex aspect-video flex-col justify-between bg-[#1c1a17] p-4 ring-1 ring-white/10 transition-colors hover:ring-gold"
            style={{ '--i': cards.length } as React.CSSProperties}
            data-cursor="View"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-light">Open the list</span>
            <span className="font-display text-[22px] leading-tight text-[#f5f2ec]">
              {market ? `All ${market.projectCount} ${market.name} projects` : `All ${totalProjects} projects`}
              <ArrowUpRight className="ms-1.5 inline h-4 w-4 text-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="ax-mega absolute inset-x-0 top-full hidden lg:block" style={{ animation: 'ax-mega-in .5s cubic-bezier(.22,1,.36,1)' }}>
      <div className="ax-container grid grid-cols-12 gap-10 py-9">
        {/* Left: markets + stages */}
        <div className="col-span-3">
          <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-gold-light">Markets</p>
          <ul className="mt-4">
            {markets.map((m) => (
              <li key={m.slug} className="border-b border-white/[0.08]">
                <button
                  onMouseEnter={() => setActive(m.slug)}
                  onFocus={() => setActive(m.slug)}
                  onClick={() => setActive(m.slug)}
                  aria-current={active === m.slug}
                  className={cn('ax-mega-market', active === m.slug && 'is-active')}
                >
                  <span>{m.name}</span>
                  <span className="ax-count-pill">{m.projectCount}</span>
                </button>
              </li>
            ))}
          </ul>
          <button
            onMouseEnter={() => setActive('featured')}
            onFocus={() => setActive('featured')}
            className={cn('mt-4 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors', active === 'featured' ? 'text-gold-light' : 'text-white/60 hover:text-gold-light')}
          >
            ← Featured projects
          </button>
        </div>

        <div className="col-span-2">
          <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-gold-light">Stage</p>
          <div className="mt-4 flex flex-col items-start gap-2.5">
            {siteConfig.stages.map((s) => (
              <a key={s.label} href="#projects" onClick={onNavigate} className="ax-stage-chip">
                <span className={cn('ax-dot', `ax-dot-${s.dot}`)} aria-hidden="true" />
                {s.label}
                <span className="tabular-nums text-white/45">{s.count}</span>
              </a>
            ))}
          </div>
          <a
            href="#projects"
            onClick={onNavigate}
            className="group mt-7 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/85 hover:text-gold-light"
          >
            All {totalProjects} projects
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
          </a>
        </div>

        {/* Right: stacked panels */}
        <div className="relative col-span-7">
          {renderPanel('featured', 'Featured projects', 'Hand-picked by our development board')}
          {markets.map((m) => renderPanel(m.slug, m.name, m.blurb))}
        </div>
      </div>
    </div>
  );
}
