'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { markets, totalProjects, marketBySlug } from '@/data/markets';
import { projects, type Project } from '@/data/projects';
import { cn } from '@/lib/utils';

type Span = 'big' | 'wide' | 'normal';

function BentoCard({
  project,
  span,
  index,
}: {
  project: Project;
  span: Span;
  index: number;
}) {
  const big = span === 'big';
  return (
    <article
      className={cn(
        'ax-bento-card group relative overflow-hidden bg-night text-[#f5f2ec]',
        span === 'big' && 'md:col-span-2 md:row-span-2',
        span === 'wide' && 'md:col-span-2',
      )}
      style={{ '--i': index } as React.CSSProperties}
      data-cursor="View"
    >
      <Image
        src={project.image}
        alt={project.name}
        fill
        sizes={big ? '(min-width:768px) 50vw, 84vw' : '(min-width:768px) 25vw, 84vw'}
        className="object-cover transition-all duration-[1400ms] ease-reveal group-hover:scale-[1.06] group-hover:opacity-0"
      />
      <Image
        src={project.hoverImage}
        alt=""
        fill
        sizes={big ? '(min-width:768px) 50vw, 84vw' : '(min-width:768px) 25vw, 84vw'}
        className="absolute inset-0 scale-[1.08] object-cover opacity-0 transition-all duration-[1400ms] ease-reveal group-hover:scale-[1.06] group-hover:opacity-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/18 to-black/12" aria-hidden="true" />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
        <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
          {project.country}
        </span>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em]',
            project.status === 'New launch'
              ? 'bg-gold text-[#221a0e]'
              : 'bg-black/55 text-white backdrop-blur-md',
          )}
        >
          {project.status}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
          {project.location}
        </p>
        <h3 className={cn('mt-1 font-display font-light leading-tight', big ? 'text-[clamp(1.9rem,3vw,2.9rem)]' : 'text-[24px]')}>
          {project.name}
        </h3>
        <p className={cn('ax-card-tagline max-w-md text-sm leading-relaxed text-white/75', big && 'is-always')}>
          {project.tagline}
        </p>
        <div className="mt-3 flex items-end justify-between gap-3 border-t border-white/20 pt-3">
          <p className="text-xs leading-relaxed text-white/70">
            <span className="font-semibold uppercase tracking-[0.12em] text-white/50">
              {project.priceFrom ? 'Starting from' : 'Type'} ·{' '}
            </span>
            {project.priceFrom ?? project.type}
            {project.units && <span className="text-white/50"> · {project.units}</span>}
          </p>
          <span className="ax-bento-arrow hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 text-white md:flex" aria-hidden="true">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
      <a href="#projects" onClick={(e) => e.preventDefault()} className="absolute inset-0" aria-label={`View ${project.name}`}>
        <span className="sr-only">View {project.name}</span>
      </a>
    </article>
  );
}

/**
 * "Global Footprint" bento grid (sand-2). First visible card is big
 * (2×2, tagline always shown); filtering re-lays the grid with a
 * staggered entrance. Desktop shows a curated set per filter; <768px
 * becomes a scroll-snap carousel with dots.
 */
export default function FootprintBento() {
  const [filter, setFilter] = useState('all');
  const [mobileIndex, setMobileIndex] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFilter = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      if (slug) setFilter(slug);
    };
    window.addEventListener('ax:filter-market', onFilter);
    return () => window.removeEventListener('ax:filter-market', onFilter);
  }, []);

  const filtered = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.countrySlug === filter)),
    [filter],
  );
  // Desktop tiles: big + wide + normal (+ portfolio fills the 2×2 block).
  const desktopProjects = filtered.slice(0, 3);
  const spans: Span[] = desktopProjects.map((_, i) => (i === 0 ? 'big' : i === 1 ? 'wide' : 'normal'));

  useEffect(() => {
    gridRef.current?.scrollTo({ left: 0 });
    setMobileIndex(0);
  }, [filter]);

  const onMobileScroll = () => {
    const el = gridRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(':scope > *');
    if (!card) return;
    const step = card.offsetWidth + 14;
    setMobileIndex(Math.min(Math.round(el.scrollLeft / step), filtered.length));
  };

  const tabs = [{ slug: 'all', label: 'All', count: totalProjects }, ...markets.map((m) => ({ slug: m.slug, label: m.name, count: m.projectCount }))];
  const activeMarket = marketBySlug(filter);

  return (
    <section id="projects" className="bg-sand-2 py-24 md:py-32" aria-labelledby="bento-title">
      <div className="ax-container">
        <div className="grid items-end gap-8 lg:grid-cols-2">
          <div>
            <p data-reveal className="ax-eyebrow text-bronze-d">Global Footprint</p>
            <h2 id="bento-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
              A Diverse Presence Across <em className="italic text-bronze-d">Regional &amp; International</em> Markets
            </h2>
          </div>
          <div data-reveal>
            <p className="max-w-md leading-relaxed text-ink-2 lg:ms-auto">
              {totalProjects} developments across 5 countries — from Doha&rsquo;s marina frontage to the
              Tripoli Corniche. Filter by market to re-lay the grid.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 lg:justify-end" role="tablist" aria-label="Filter projects by market">
              {tabs.map((t) => (
                <button
                  key={t.slug}
                  role="tab"
                  aria-selected={filter === t.slug}
                  onClick={() => setFilter(t.slug)}
                  className={cn(
                    'rounded-full border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-all',
                    filter === t.slug
                      ? 'border-ink bg-ink text-[#f5f2ec]'
                      : 'border-[var(--line)] bg-transparent text-ink-2 hover:border-bronze-d hover:text-ink',
                  )}
                >
                  {t.label} <span className={cn('ms-1 tabular-nums', filter === t.slug ? 'text-gold-light' : 'text-bronze-d')}>{t.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div key={filter} ref={gridRef} onScroll={onMobileScroll} className="ax-bento-grid mt-12" aria-label="Projects">
          {desktopProjects.map((p, i) => (
            <BentoCard key={p.id} project={p} span={spans[i]} index={i} />
          ))}
          {/* Portfolio tile — last cell */}
          <button
            onClick={() => setFilter('all')}
            className="ax-bento-card ax-tile-pattern group relative flex flex-col justify-between overflow-hidden p-6 text-start text-[#f5f2ec] md:col-span-2"
            style={{ '--i': desktopProjects.length } as React.CSSProperties}
            data-cursor="View"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-light">Portfolio</span>
            <span>
              <span className="block font-display text-[clamp(1.8rem,3vw,2.6rem)] font-light leading-tight">
                {activeMarket ? `${activeMarket.projectCount} developments` : `${totalProjects} developments`}
              </span>
              <span className="mt-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-light">
                Explore all
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
              </span>
            </span>
          </button>
        </div>

        {/* Mobile dots */}
        <div className="ax-bento-dots mt-5 items-center justify-center gap-2" aria-hidden="true">
          {filtered.map((p, i) => (
            <span
              key={p.id}
              className={cn(
                'h-2 rounded-full transition-all duration-500',
                i === mobileIndex ? 'w-7 bg-gold' : 'w-2 bg-ink/25',
              )}
            />
          ))}
        </div>
        <p className="mt-4 text-xs uppercase tracking-[0.14em] text-ink-2" aria-live="polite">
          Showing {desktopProjects.length} of {filtered.length} sample projects
          {activeMarket ? ` · ${activeMarket.projectCount} in ${activeMarket.name}` : ''}
        </p>
      </div>
    </section>
  );
}
