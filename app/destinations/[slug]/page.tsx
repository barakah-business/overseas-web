import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { markets, type Market } from '@/data/markets';
import { propertiesByMarket } from '@/data/properties';
import { news } from '@/data/news';
import { siteConfig } from '@/config/site';
import PropertyCard from '@/components/PropertyCard';
import PropertyEnquiryCTA from '@/components/PropertyEnquiryCTA';
import AdvisorCTA from '@/components/AdvisorCTA';

/**
 * DESTINATION DETAIL — /destinations/[slug] (dynamic from @/data/markets).
 *
 * Live markets render the shared template: H05 hero (panelEyebrow /
 * panelCopy verbatim), contract cities only, market properties, a marked
 * dossier placeholder (no verified dossier content has been supplied —
 * no legal/tax/visa text is invented), market insights, CTA band and the
 * global disclaimer. Greece (coming-soon) renders hero + notice + CTA
 * only: no cities, properties, insights or dossier.
 *
 * Dubai ⇄ UAE: each page cross-links to the other and neither duplicates
 * the other's cities, properties or insights.
 *
 * Insight filtering: news records carry only a coarse `category` (the
 * Dubai areas guide is filed under "UAE"), so insights are mapped by
 * explicit slug groups rather than by category string-matching.
 */

export function generateStaticParams() {
  return markets.map((m) => ({ slug: m.slug }));
}

const marketBySlug = (slug: string) => markets.find((m) => m.slug === slug);

/** H05 panel subhead = panelEyebrow text after the em dash (fallback: whole eyebrow). */
const panelSubhead = (m: Market) => m.panelEyebrow.split('—')[1]?.trim() ?? m.panelEyebrow;

const INSIGHT_SLUGS_BY_MARKET: Record<string, string[]> = {
  turkiye: ['guide-turkiye-process', 'guide-offplan-checks'],
  dubai: ['guide-dubai-areas'],
  uae: ['guide-uae-beyond-dubai', 'guide-offplan-checks'],
  'united-kingdom': ['guide-uk-leasehold'],
  greece: [],
};

const CROSS_LINK: Record<string, { id: string; label: string }> = {
  dubai: { id: 'uae', label: 'UAE' },
  uae: { id: 'dubai', label: 'Dubai' },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const market = marketBySlug(slug);
  if (!market) return { title: 'Destination Not Found | Overseas Property & Business Consultants' };

  const title = `${market.label} Property | Overseas Property & Business Consultants`;
  // Meta generated from the verbatim H05 panel copy — nothing added.
  const description = market.panelCopy;

  return {
    title,
    description,
    alternates: { canonical: `/destinations/${market.slug}` },
    openGraph: {
      title,
      description,
      url: `/destinations/${market.slug}`,
      type: 'website',
      images: market.heroImage ? [{ url: market.heroImage, alt: market.label }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: market.heroImage ? [market.heroImage] : undefined,
    },
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const market = marketBySlug(slug);
  if (!market) notFound();

  const comingSoon = market.status === 'coming-soon';
  const title = `${market.label} Property | Overseas Property & Business Consultants`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: title,
        url: `${siteConfig.seo.url}/destinations/${market.slug}`,
        description: market.panelCopy,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.seo.url },
          { '@type': 'ListItem', position: 2, name: 'Destinations', item: `${siteConfig.seo.url}/destinations` },
          {
            '@type': 'ListItem',
            position: 3,
            name: market.label,
            item: `${siteConfig.seo.url}/destinations/${market.slug}`,
          },
        ],
      },
    ],
  };

  const marketProperties = propertiesByMarket(market.id);
  const insights = (INSIGHT_SLUGS_BY_MARKET[market.id] ?? [])
    .map((s) => news.find((n) => n.slug === s))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));
  const crossLink = CROSS_LINK[market.id];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1 + 2) Breadcrumb + hero (H05 verbatim) */}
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
              <li>
                <Link href="/destinations" className="transition-colors hover:text-[#7FD1AE]">
                  Destinations
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[#7FD1AE]">
                {market.label}
              </li>
            </ol>
          </nav>
          <p className="ax-eyebrow text-[#7FD1AE]">{market.panelEyebrow}</p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            {market.label} — <em className="italic text-[#7FD1AE]">{panelSubhead(market)}</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75 md:text-lg">{market.panelCopy}</p>
          {comingSoon ? null : (
            <div className="mt-8 flex flex-wrap gap-3 [&>button]:w-auto">
              <Link href={`/properties?destination=${market.id}`} className="ax-btn ax-btn-brand">
                View Market Properties <ArrowUpRight className="h-4 w-4" />
              </Link>
              <AdvisorCTA />
            </div>
          )}
        </div>
      </section>

      {comingSoon ? (
        /* Greece: coming-soon notice + advisor CTA only */
        <section className="bg-paper px-6 py-24 md:py-32">
          <div className="ax-container">
            <div className="rounded-[16px] border border-dashed border-[var(--line)] bg-paper-2 px-6 py-14 text-center md:px-12">
              <p className="ax-eyebrow text-brand-blue-deep">COMING SOON</p>
              <h2 className="mx-auto mt-5 max-w-2xl font-display text-[30px] font-light leading-snug text-ink">
                {market.label} — <em className="italic text-brand-teal">Coming Soon</em>
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-relaxed text-ink-2">{market.summary}</p>
              <div className="mt-8 flex justify-center">
                <AdvisorCTA />
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* 3) Cities & coverage — contract cities only */}
          <section className="bg-paper py-20 md:py-28" aria-labelledby="cities-title">
            <div className="ax-container">
              <p className="ax-eyebrow text-brand-blue-deep">CITIES &amp; COVERAGE</p>
              <h2
                id="cities-title"
                className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
              >
                Where We Cover <em className="italic text-brand-teal">{market.label}</em>
              </h2>
              <ul className="mt-10 flex flex-wrap gap-2" aria-label={`Cities in coverage in ${market.label}`}>
                {market.cities.map((city) => (
                  <li
                    key={city}
                    className="rounded-full border border-[var(--line)] bg-paper-2 px-4 py-2 text-sm font-semibold text-ink"
                  >
                    {city}
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink-2">
                Coverage is confirmed at the time of enquiry.
              </p>
              {crossLink ? (
                <p className="mt-6 text-sm text-ink-2">
                  See also:{' '}
                  <Link
                    href={`/destinations/${crossLink.id}`}
                    className="group inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.14em] text-[11px] text-brand-blue-deep"
                  >
                    <span className="link-line">{crossLink.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </p>
              ) : null}
            </div>
          </section>

          {/* 4) Featured properties from this market */}
          <section className="bg-paper-2 py-20 md:py-28" aria-labelledby="featured-title">
            <div className="ax-container">
              <p className="ax-eyebrow text-brand-blue-deep">FEATURED PROPERTIES</p>
              <h2
                id="featured-title"
                className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
              >
                Properties in <em className="italic text-brand-teal">{market.label}</em>
              </h2>
              {marketProperties.length === 0 ? (
                <div className="mt-10 rounded-[16px] border border-dashed border-[var(--line)] bg-paper px-6 py-14 text-center">
                  <p className="mx-auto max-w-md font-display text-[24px] font-light leading-snug text-ink">
                    No properties are currently published for {market.label}. Tell us what you’re considering and
                    we’ll confirm current availability.
                  </p>
                  <div className="mt-7 flex justify-center">
                    <AdvisorCTA />
                  </div>
                </div>
              ) : (
                <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {marketProperties.map((p) => (
                    <PropertyCard key={p.id} property={p} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 5) Destination dossier — not supplied; marked placeholder, nothing invented */}
          <section className="bg-paper py-20 md:py-28" aria-labelledby="dossier-title">
            <div className="ax-container">
              <p className="ax-eyebrow text-brand-blue-deep">DESTINATION DOSSIER</p>
              <h2
                id="dossier-title"
                className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
              >
                Understanding the <em className="italic text-brand-teal">{market.label}</em> Market
              </h2>
              <p className="mt-5 max-w-2xl leading-relaxed text-ink-2">
                Each market has its own ownership framework, transaction process, costs and investment
                characteristics. Verified destination-specific guidance will be published here once supplied.
              </p>
              <p
                data-placeholder="true"
                className="mt-8 rounded-[12px] border border-dashed border-[#B03A2E]/50 bg-[#FDEFD8] px-5 py-4 text-sm font-semibold text-ink"
              >
                [CLIENT INPUT REQUIRED: destination dossier]
              </p>
            </div>
          </section>

          {/* 6) Insight links — omitted when the market has none */}
          {insights.length > 0 ? (
            <section className="bg-paper-2 py-20 md:py-28" aria-labelledby="insights-title">
              <div className="ax-container">
                <p className="ax-eyebrow text-brand-blue-deep">MARKET INSIGHTS</p>
                <h2
                  id="insights-title"
                  className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
                >
                  Insights on <em className="italic text-brand-teal">{market.label}</em>
                </h2>
                <div className="mt-12 grid gap-6 md:grid-cols-2">
                  {insights.map((n) => (
                    <article
                      key={n.slug}
                      className="group flex flex-col overflow-hidden rounded-[16px] border border-[var(--line)] bg-paper"
                    >
                      <div className="relative aspect-[16/9] overflow-hidden">
                        <Image
                          src={n.heroImage}
                          alt=""
                          fill
                          sizes="(max-width:768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                        <span className="absolute start-4 top-4 rounded-full bg-brand-blue px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                          {n.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                          {n.category}
                          {n.isPlaceholder ? ' · Guide in preparation' : ''}
                        </p>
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
              </div>
            </section>
          ) : null}

          {/* 7) CTA band */}
          <section className="bg-night px-6 py-20 text-paper md:py-28" aria-labelledby="cta-title">
            <div className="ax-container">
              <h2
                id="cta-title"
                className="ax-h2 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em]"
              >
                Discuss {market.label} <em className="italic text-[#7FD1AE]">with an Advisor</em>
              </h2>
              <p className="mt-5 max-w-2xl leading-relaxed text-white/70">
                Tell us the destination and what you are considering. We confirm current availability, prices
                and next steps with the relevant parties.
              </p>
              <div className="mt-8 flex flex-wrap gap-3 [&>button]:w-auto">
                <AdvisorCTA />
                <PropertyEnquiryCTA projectName={market.label} market={market.id} label="Enquire Now" />
              </div>

              {/* 8) Disclaimer microcopy */}
              <p className="mt-10 max-w-4xl text-[11px] leading-relaxed text-white/50">
                {siteConfig.brand.disclaimer}
              </p>
            </div>
          </section>
        </>
      )}
    </>
  );
}
