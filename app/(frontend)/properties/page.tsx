import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';
import Link from 'next/link';
import { ArrowUpRight, Download } from 'lucide-react';
import { getProperties, getResources, getMarkets, getCategories } from '@/src/server/queries';
import { siteConfig } from '@/config/site';
import PropertyListing, { type PropertyFilterParams } from '@/components/PropertyListing';

/**
 * PROPERTIES — /properties (listing page; detail route /properties/[slug]
 * renders each record from the same contract, placeholders included as
 * draft-state pages).
 *
 *  - Hero eyebrow + body paragraph are H06 verbatim (see FootprintBento).
 *  - All seed records are placeholders (`isPlaceholder: true`, no verified
 *    prices) — cards therefore show "Price on request" / "Subject to
 *    confirmation" via PropertyCard, and no counts are shown anywhere.
 *  - JSON-LD: CollectionPage always; ItemList is built only from
 *    non-placeholder records (none exist yet, so it is omitted rather
 *    than pointing at placeholder/detail URLs that do not exist).
 *  - Resource PDFs link only when @/data/resources supplies an href;
 *    all three are currently null → shown as "Available on request".
 */

const TITLE = 'Properties | Overseas Property & Business Consultants';
const DESCRIPTION =
  'Browse selected residential, luxury, commercial and investment property opportunities across Türkiye, Dubai, the UAE and the United Kingdom. Filter by destination, stage, property type and city — pricing and availability subject to confirmation.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/properties' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/properties',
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

function buildJsonLd(publishedProperties: Awaited<ReturnType<typeof getProperties>>) {
  return {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: TITLE,
      url: `${siteConfig.seo.url}/properties`,
      description: DESCRIPTION,
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.seo.url },
          { '@type': 'ListItem', position: 2, name: 'Properties', item: `${siteConfig.seo.url}/properties` },
        ],
      },
      ...(publishedProperties.length
        ? {
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: publishedProperties.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                url: `${siteConfig.seo.url}/properties/${p.slug}`,
                name: p.title,
              })),
            },
          }
        : {}),
    },
  ],
  };
}

/**
 * Dev-only placeholder banner. Visible in development while seed records
 * are placeholders; disable anytime with NEXT_PUBLIC_PLACEHOLDER_BANNER=false.
 * Never renders in production.
 */

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<PropertyFilterParams>;
}) {
  const params = await searchParams;
  const [properties, resources, markets, categories] = await Promise.all([getProperties(), getResources(), getMarkets(), getCategories()]);
  const publishedProperties = properties.filter((p) => !p.isPlaceholder);
  const jsonLd = buildJsonLd(publishedProperties);
  const showPlaceholderBanner =
    process.env.NODE_ENV === 'development' &&
    process.env.NEXT_PUBLIC_PLACEHOLDER_BANNER !== 'false' &&
    properties.some((p) => p.isPlaceholder);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1) Hero / listing header — H06 verbatim eyebrow + paragraph */}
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
                Properties
              </li>
            </ol>
          </nav>
          <p className="ax-eyebrow text-[#7FD1AE]">RESIDENTIAL · LUXURY · COMMERCIAL · INVESTMENT</p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Explore Our <em className="italic text-[#7FD1AE]">Property Portfolio</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75 md:text-lg">
            Browse properties by destination, location, category and project status. Each listing
            provides the available property information and a direct route to request current
            pricing, availability and supporting documents.
          </p>
        </div>
      </section>

      {showPlaceholderBanner ? (
        <p
          role="status"
          className="bg-[#B03A2E] px-6 py-3 text-center text-[11px] font-bold uppercase tracking-[0.16em] text-white"
        >
          Placeholder data — replace with CMS records before launch
        </p>
      ) : null}

      {/* 2–4) Filters, grid, empty state (URL-synced, server-rendered) + 6) disclaimer in component */}
      <PropertyListing params={params} properties={properties} markets={markets} categories={categories} />

      {/* 5) Buyer resources strip — H11 titles/descriptions verbatim; links only for approved PDFs */}
      <section className="bg-paper py-16 md:py-24" aria-labelledby="resources-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">BUYER &amp; INVESTOR RESOURCES</p>
          <h2
            id="resources-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            Buyer <em className="italic text-brand-teal">Resources</em>
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {resources.map((r) => {
              const available = typeof r.href === 'string' && r.href.length > 0;
              const isCompanyProfile = r.title === 'Company Profile';
              return (
                <article key={r.title} className="flex flex-col rounded-[16px] border border-[var(--line)] bg-paper-2 p-7">
                  <h3 className="font-display text-[24px] font-light leading-tight text-ink">{r.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-2">{r.description}</p>
                  <div className="mt-6">
                    {available ? (
                      <a href={r.href ?? '#'} className="ax-btn ax-btn-dark !h-11" download>
                        {isCompanyProfile ? 'View Company Profile' : 'Download Guide'} <Download className="h-4 w-4" />
                      </a>
                    ) : (
                      <p className="inline-flex items-center gap-2 text-sm font-semibold text-ink-2">
                        Available on request <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
