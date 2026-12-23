import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { NewsRecord } from '@/lib/siteTypes';
import { getNews, getMarkets, type SiteNewsRecord } from '@/src/server/queries';

const articleTypes = ['Market updates', 'Buyer guides', 'Destination articles', 'Investment explainers'] as const;
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

/**
 * NEWS & INSIGHTS — /news (index; /news/[slug] detail is a later prompt —
 * card links already map to those future URLs).
 *
 * Copy provenance:
 *  - Hero eyebrow/heading/body: H10 verbatim (see NewsRotator); the meta
 *    description is the H10 body sentence, verbatim.
 *  - Records: /data/news as supplied. Every record is a placeholder with
 *    `date: null` and `readingTime: 'TBD'` — cards therefore omit the
 *    date/reading-time elements rather than inventing them, and flag
 *    placeholders with the homepage's "Guide in preparation" wording.
 *  - Filters are URL params (?category=…&destination=…, kebab slugs /
 *    market ids) exactly like /properties; Greece is disabled and a
 *    hand-edited ?destination=greece falls back to All. No counts are
 *    shown (no CMS count query exists). Article-type and destination
 *    mappings are the editorial slug maps in @/data/news.
 *  - No newsletter block: no real signup endpoint exists, so none is shown.
 */

const TITLE = 'News & Insights | Overseas Property & Business Consultants';
const DESCRIPTION =
  'Read practical guides, market updates and property ownership explainers covering Türkiye, Dubai, the wider UAE and the United Kingdom.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/news' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/news',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [...DEFAULT_TWITTER_IMAGES],
  },
};

const PAGE_SIZE = 6;

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Readable date ("December 6, 2026") only when the record carries one. */
const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : null;

/** Reading time only when the record carries a real value (seeds are "TBD"). */
const readingTimeLabel = (n: NewsRecord) =>
  n.readingTime.trim() && n.readingTime.trim().toUpperCase() !== 'TBD' ? n.readingTime : null;

type Filters = { category: string; destination: string };

function parseFilters(
  params: { category?: string; destination?: string },
  liveIds: string[],
): Filters {
  const category = articleTypes.find((t) => slugify(t) === (params.category ?? '')) ?? '';
  const destination = liveIds.some((id) => id === (params.destination ?? ''))
    ? (params.destination as string)
    : '';
  return { category, destination };
}

function hrefFor(next: Filters, limit?: number) {
  const q = new URLSearchParams();
  if (next.category) q.set('category', slugify(next.category));
  if (next.destination) q.set('destination', next.destination);
  if (limit != null) q.set('limit', String(limit));
  const query = q.toString();
  return query ? `/news?${query}` : '/news';
}

function chipClass(active: boolean) {
  return cn(
    'inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-all',
    active
      ? 'border-ink bg-ink text-paper'
      : 'border-[var(--line)] bg-transparent text-ink-2 hover:border-brand-teal hover:text-ink',
  );
}

function FilterGroup({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function MetaLine({ item }: { item: SiteNewsRecord }) {
  const date = formatDate(item.date);
  const readingTime = readingTimeLabel(item);
  const parts = Array.from(new Set([item.articleType, item.category, date, readingTime].filter(Boolean)));
  return (
    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
      {parts.join(' · ')}
      {item.isPlaceholder ? ' · Guide in preparation' : ''}
    </p>
  );
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; destination?: string; limit?: string }>;
}) {
  const params = await searchParams;
  const [news, markets] = await Promise.all([getNews(), getMarkets()]);
  const liveDestinations = markets.filter((m) => m.status === 'live');
  const comingSoonDestinations = markets.filter((m) => m.status === 'coming-soon');
  const filters = parseFilters(params, liveDestinations.map((m) => m.id));
  const limit = Math.max(PAGE_SIZE, Number(params.limit) || 0);
  const hasActiveFilters = Boolean(filters.category || filters.destination);

  const filtered = news.filter(
    (n) =>
      (!filters.category || n.articleType === filters.category || n.category === filters.category) &&
      (!filters.destination || n.marketIds.includes(filters.destination)),
  );
  const [featured, ...rest] = filtered;
  const shownRest = rest.slice(0, Math.max(0, limit - 1));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        name: TITLE,
        url: `${siteConfig.seo.url}/news`,
        description: DESCRIPTION,
      },
      {
        '@type': 'ItemList',
        itemListElement: news.map((n, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${siteConfig.seo.url}/news/${n.slug}`,
          name: n.title,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.seo.url },
          { '@type': 'ListItem', position: 2, name: 'News & Insights', item: `${siteConfig.seo.url}/news` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1) Hero — H10 verbatim */}
      <section className="bg-night px-6 pb-20 pt-36 text-paper md:pb-28 md:pt-44">
        <div className="ax-container">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">
              <li>
                <Link href="/" className="transition-colors hover:text-[#7FD1AE]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[#7FD1AE]">
                News &amp; Insights
              </li>
            </ol>
          </nav>
          <p className="ax-eyebrow text-[#7FD1AE]">LATEST FROM OUR MARKETS</p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Market Knowledge for <em className="italic text-[#7FD1AE]">Better Property Decisions</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75 md:text-lg">{DESCRIPTION}</p>
        </div>
      </section>

      {/* 3) Filters — URL-synced links, no counts */}
      <section className="bg-paper-2 py-14 md:py-16" aria-labelledby="news-filters-title">
        <div className="ax-container">
          <h2 id="news-filters-title" className="sr-only">
            Filter insights
          </h2>
          <div className="space-y-6">
            <FilterGroup legend="Category">
              <Link
                href={hrefFor({ ...filters, category: '' })}
                aria-current={!filters.category || undefined}
                className={chipClass(!filters.category)}
              >
                All categories
              </Link>
              {articleTypes.map((t) => (
                <Link
                  key={t}
                  href={hrefFor({ ...filters, category: t })}
                  aria-current={filters.category === t || undefined}
                  className={chipClass(filters.category === t)}
                >
                  {t}
                </Link>
              ))}
            </FilterGroup>

            <FilterGroup legend="Destination">
              <Link
                href={hrefFor({ ...filters, destination: '' })}
                aria-current={!filters.destination || undefined}
                className={chipClass(!filters.destination)}
              >
                All
              </Link>
              {liveDestinations.map((m) => (
                <Link
                  key={m.id}
                  href={hrefFor({ ...filters, destination: m.id })}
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

            {hasActiveFilters ? (
              <Link
                href="/news"
                className="inline-flex min-h-[44px] items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep"
              >
                <span className="link-line">Clear all filters</span> <ArrowUpRight className="h-4 w-4" />
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* 2) Featured article + latest grid (or empty state) */}
      <section className="bg-paper py-20 md:py-28" aria-labelledby="articles-title">
        <div className="ax-container">
          <h2 id="articles-title" className="sr-only">
            Latest articles
          </h2>

          {!featured ? (
            <div className="rounded-[16px] border border-dashed border-[var(--line)] bg-paper-2 px-6 py-14 text-center">
              <p className="mx-auto max-w-md font-display text-[24px] font-light leading-snug text-ink">
                No articles match your filters yet.
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-2">
                Try another category or destination.
              </p>
              <Link href="/news" className="ax-btn ax-btn-dark mt-7">
                View all insights <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              {/* Featured article */}
              <article
                data-placeholder={featured.isPlaceholder || undefined}
                className="group grid overflow-hidden rounded-[16px] border border-[var(--line)] bg-paper-2 lg:grid-cols-2"
              >
                <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[320px]">
                  <Image
                    src={featured.heroImage}
                    alt=""
                    fill
                    priority
                    sizes="(max-width:1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute start-4 top-4 rounded-full bg-brand-blue px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                    Featured
                  </span>
                </div>
                <div className="flex flex-col p-7 md:p-10">
                  <MetaLine item={featured} />
                  <h3 className="mt-4 font-display text-[32px] font-light leading-tight text-ink">
                    <Link href={`/news/${featured.slug}`} className="transition-colors hover:text-brand-blue-deep">
                      {featured.title}
                    </Link>
                  </h3>
                  <p className="mt-4 flex-1 leading-relaxed text-ink-2">{featured.excerpt}</p>
                  <Link
                    href={`/news/${featured.slug}`}
                    className="group/link mt-8 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep"
                  >
                    <span className="link-line">Read Article</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>

              {/* Latest grid */}
              {shownRest.length > 0 ? (
                <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {shownRest.map((n) => (
                    <article
                      key={n.slug}
                      data-placeholder={n.isPlaceholder || undefined}
                      className="group flex flex-col overflow-hidden rounded-[16px] border border-[var(--line)] bg-paper-2"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <Image
                          src={n.heroImage}
                          alt=""
                          fill
                          sizes="(max-width:768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                        <span className="absolute start-4 top-4 rounded-full bg-brand-blue px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                          {n.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <MetaLine item={n} />
                        <h3 className="mt-3 font-display text-[24px] font-light leading-tight text-ink">
                          <Link href={`/news/${n.slug}`} className="transition-colors hover:text-brand-blue-deep">
                            {n.title}
                          </Link>
                        </h3>
                        <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-2">{n.excerpt}</p>
                        <Link
                          href={`/news/${n.slug}`}
                          className="group/link mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep"
                        >
                          <span className="link-line">Read Article</span>
                          <ArrowUpRight
                            className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}

              {/* 4) Load more — only when more filtered records exist */}
              {limit < filtered.length ? (
                <div className="mt-10 flex justify-center">
                  <Link href={hrefFor(filters, limit + PAGE_SIZE)} className="ax-btn ax-btn-dark">
                    Load more <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : null}
            </>
          )}

          {/* 6) Disclaimer microcopy (5: newsletter omitted — no signup endpoint exists) */}
          <p className="mt-12 max-w-4xl text-[11px] leading-relaxed text-ink-2">{siteConfig.brand.disclaimer}</p>
        </div>
      </section>
    </>
  );
}
