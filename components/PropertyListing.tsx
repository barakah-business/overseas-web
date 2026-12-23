import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { CategoryInfo, Market, PropertyOpportunity } from '@/lib/siteTypes';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import PropertyCard from './PropertyCard';
import AdvisorCTA from './AdvisorCTA';

/**
 * PROPERTIES listing grid + filters (/properties, sections 2–4 and 6).
 * Server-rendered: filter state lives in the URL query params
 * (?stage=…&destination=…&type=…&city=…, values are kebab slugs of the
 * contract labels; destination is the market id) so filtered views are
 * shareable, crawlable and work without JS. Chips are links; changing a
 * filter resets the "load more" limit.
 *
 * Guardrails:
 *  - Greece is 'coming-soon' in @/data/markets: its chip is disabled and
 *    a hand-edited ?destination=greece is ignored (falls back to All).
 *  - Unknown stage/type/city values are dropped, not matched loosely;
 *    a city from another destination is likewise dropped.
 *  - No counts are rendered anywhere (no CMS count query exists), and
 *    "Load more" appears only when the filtered set exceeds what is
 *    shown — never with a fabricated total.
 *  - Price / bedrooms / currency filters are omitted: no record carries
 *    a verified priceFrom/currency and unitMix is free text, so there is
 *    nothing verified to filter on. City is included because records
 *    carry a structured city field (options derived from the data).
 *  - Order is the records' contract order; no sorting is offered.
 */

const PAGE_SIZE = 6;

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');



export interface PropertyFilterParams {
  stage?: string;
  destination?: string;
  type?: string;
  city?: string;
  limit?: string;
}

type Filters = { stage: string; destination: string; type: string; city: string };

function parseFilters(
  params: PropertyFilterParams,
  liveDestinations: Market[],
  categories: CategoryInfo[],
  properties: PropertyOpportunity[],
): Filters {
  const stage = siteConfig.stages.find((s) => slugify(s) === (params.stage ?? '')) ?? '';
  const destParam = params.destination === 'dubai' ? 'uae' : params.destination;
  const destination = liveDestinations.some((m) => m.id === (destParam ?? '')) ? (destParam as string) : '';
  const type = categories.find((c) => slugify(c.title) === (params.type ?? ''))?.title ?? '';
  const cityPool = properties.filter((p) => !destination || p.marketId === destination);
  const city = cityPool.find((p) => slugify(p.city) === (params.city ?? ''))?.city ?? '';
  return { stage, destination, type, city };
}

function hrefFor(next: Filters, limit?: number) {
  const q = new URLSearchParams();
  if (next.stage) q.set('stage', slugify(next.stage));
  if (next.destination) q.set('destination', next.destination);
  if (next.type) q.set('type', slugify(next.type));
  if (next.city) q.set('city', slugify(next.city));
  if (limit != null) q.set('limit', String(limit));
  const query = q.toString();
  return query ? `/properties?${query}` : '/properties';
}

function chipClass(active: boolean) {
  return cn(
    'inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-all',
    active
      ? 'border-ink bg-ink text-paper'
      : 'border-[var(--line)] bg-transparent text-ink-2 hover:border-brand-teal hover:text-ink',
  );
}

function FilterGroup({
  legend,
  children,
}: {
  legend: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export default function PropertyListing({ params, properties, markets, categories }: { params: PropertyFilterParams; properties: PropertyOpportunity[]; markets: Market[]; categories: CategoryInfo[] }) {
  const liveDestinations = markets.filter((m) => m.status === 'live');
  const comingSoonDestinations = markets.filter((m) => m.status === 'coming-soon');
  const filters = parseFilters(params, liveDestinations, categories, properties);
  const limit = Math.max(PAGE_SIZE, Number(params.limit) || 0);
  const hasActiveFilters = Boolean(filters.stage || filters.destination || filters.type || filters.city);

  const filtered = properties.filter(
    (p) =>
      (!filters.stage || p.stage === filters.stage) &&
      (!filters.destination || p.marketId === filters.destination) &&
      (!filters.type || p.propertyType === filters.type) &&
      (!filters.city || p.city === filters.city),
  );
  const shown = filtered.slice(0, limit);

  const cityPool = properties.filter((p) => !filters.destination || p.marketId === filters.destination);
  const cityOptions = Array.from(new Set(cityPool.map((p) => p.city)));

  return (
    <section className="bg-paper-2 py-16 md:py-24" aria-labelledby="filters-title">
      <div className="ax-container">
        <h2 id="filters-title" className="sr-only">
          Filter properties
        </h2>

        {/* Filters — no counts (no verified count query); chips are shareable links */}
        <div className="space-y-6">
          <FilterGroup legend="Stage">
            <Link href={hrefFor({ ...filters, stage: '' })} aria-current={!filters.stage || undefined} className={chipClass(!filters.stage)}>
              All Properties
            </Link>
            {siteConfig.stages.map((s) => (
              <Link
                key={s}
                href={hrefFor({ ...filters, stage: s })}
                aria-current={filters.stage === s || undefined}
                className={chipClass(filters.stage === s)}
              >
                {s}
              </Link>
            ))}
          </FilterGroup>

          <FilterGroup legend="Destination">
            <Link
              href={hrefFor({ ...filters, destination: '', city: '' })}
              aria-current={!filters.destination || undefined}
              className={chipClass(!filters.destination)}
            >
              All
            </Link>
            {liveDestinations.map((m) => (
              <Link
                key={m.id}
                href={hrefFor({ ...filters, destination: m.id, city: '' })}
                aria-current={filters.destination === m.id || undefined}
                className={chipClass(filters.destination === m.id)}
              >
                {m.label}
              </Link>
            ))}
            {comingSoonDestinations.map((m) => (
              <span
                key={m.id}
                aria-disabled="true"
                title={`${m.label} — Coming soon`}
                className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center rounded-full border border-dashed border-[var(--line)] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-2/60"
              >
                {m.label} — Coming soon
              </span>
            ))}
          </FilterGroup>

          <FilterGroup legend="Property type">
            <Link href={hrefFor({ ...filters, type: '' })} aria-current={!filters.type || undefined} className={chipClass(!filters.type)}>
              All types
            </Link>
            {categories.map((c) => (
              <Link
                key={c.title}
                href={hrefFor({ ...filters, type: c.title })}
                aria-current={filters.type === c.title || undefined}
                className={chipClass(filters.type === c.title)}
              >
                {c.title}
              </Link>
            ))}
          </FilterGroup>

          <FilterGroup legend="City">
            <Link href={hrefFor({ ...filters, city: '' })} aria-current={!filters.city || undefined} className={chipClass(!filters.city)}>
              All cities
            </Link>
            {cityOptions.map((c) => (
              <Link
                key={c}
                href={hrefFor({ ...filters, city: c })}
                aria-current={filters.city === c || undefined}
                className={chipClass(filters.city === c)}
              >
                {c}
              </Link>
            ))}
          </FilterGroup>

          {hasActiveFilters ? (
            <Link
              href="/properties"
              className="inline-flex min-h-[44px] items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep"
            >
              <span className="link-line">Clear all filters</span> <ArrowUpRight className="h-4 w-4" />
            </Link>
          ) : null}
        </div>

        {/* Grid / empty state */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-[16px] border border-dashed border-[var(--line)] bg-paper px-6 py-14 text-center">
            <p className="mx-auto max-w-md font-display text-[26px] font-light leading-snug text-ink">
              No properties match your filters. Try another destination or contact an advisor.
            </p>
            <div className="mt-7 flex justify-center">
              <AdvisorCTA />
            </div>
          </div>
        ) : (
          <>
            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
            {limit < filtered.length ? (
              <div className="mt-10 flex justify-center">
                <Link href={hrefFor(filters, limit + PAGE_SIZE)} className="ax-btn ax-btn-dark">
                  Load more <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            ) : null}
          </>
        )}

        {/* Global disclaimer microcopy */}
        <p className="mt-10 max-w-4xl text-[11px] leading-relaxed text-ink-2">{siteConfig.brand.disclaimer}</p>
      </div>
    </section>
  );
}
