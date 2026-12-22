import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, BadgeCheck, Download, MapPin, MessageCircle } from 'lucide-react';
import type { PropertyOpportunity } from '@/lib/siteTypes';
import { getProperties, getProperty, getMarkets, getResources } from '@/src/server/queries';
import { siteConfig } from '@/config/site';
import PropertyCard from '@/components/PropertyCard';
import PropertyEnquiryCTA from '@/components/PropertyEnquiryCTA';
import AdvisorCTA from '@/components/AdvisorCTA';

/**
 * PROPERTY DETAIL — /properties/[slug] (dynamic from @/data/properties).
 *
 * Everything rendered here comes from the record (or the markets/resources
 * contracts). Nothing is invented: no prices, completion dates, amenities
 * or developer claims exist in the contract, so none are shown. Values
 * that read as placeholders in the seed data ("To be confirmed") are
 * treated as missing.
 *
 * JSON-LD: RealEstateListing only for a verified, non-placeholder record
 * carrying a price + currency + image; otherwise a minimal WebPage +
 * BreadcrumbList. All current seed records take the minimal path.
 */

export async function generateStaticParams() {
  const properties = await getProperties();
  return properties.map((p) => ({ slug: p.slug }));
}

/** True when a contract value carries real information (not a seed placeholder). */
const meaningful = (v?: string | null) =>
  typeof v === 'string' && v.trim().length > 0 && !/to be confirmed/i.test(v);

const formatVerifiedDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'pending';

const verifiedPrice = (p: PropertyOpportunity) =>
  p.priceFrom != null && p.currency ? `${p.currency} ${p.priceFrom.toLocaleString('en-GB')}` : null;

const BLUR_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='12'%3E%3Crect width='16' height='12' fill='%23dbe5e8'/%3E%3C/svg%3E";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getProperty(slug);
  if (!property) return { title: 'Property Not Found | Overseas Property & Business Consultants' };

  const title = `${property.title} — ${property.city}, ${property.country} | Overseas Property & Business Consultants`;
  // Generated only from supplied fields; missing fields are omitted, not filled in.
  const description =
    (meaningful(property.summary) ? property.summary.trim() : null) ??
    `${property.title} — ${property.propertyType} in ${property.city}, ${property.country} (${property.stage}).`;

  return {
    title,
    description,
    alternates: { canonical: `/properties/${property.slug}` },
    openGraph: {
      title,
      description,
      url: `/properties/${property.slug}`,
      type: 'website',
      images: property.images[0] ? [{ url: property.images[0], alt: property.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: property.images[0] ? [property.images[0]] : undefined,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [property, allProperties, markets, resources] = await Promise.all([getProperty(slug), getProperties(), getMarkets(), getResources()]);
  if (!property) notFound();
  const properties = allProperties;
  const marketById = (id: string) => markets.find((m) => m.id === id);
  const market = marketById(property.marketId);
  const marketLabel = market?.label ?? property.country;
  const isDraft = property.isPlaceholder || property.sourceStatus !== 'verified';
  const price = verifiedPrice(property);
  const whatsappHref = siteConfig.brand.whatsappHref;

  const related = properties.filter((p) => p.marketId === property.marketId && p.id !== property.id);
  const detailResources = resources.filter((r) => r.title !== 'Company Profile');

  const breadcrumbItems = [
    { name: 'Home', item: siteConfig.seo.url },
    { name: 'Properties', item: `${siteConfig.seo.url}/properties` },
    { name: marketLabel, item: `${siteConfig.seo.url}/properties?destination=${property.marketId}` },
    { name: property.title, item: `${siteConfig.seo.url}/properties/${property.slug}` },
  ];

  const canEmitListing =
    !property.isPlaceholder &&
    property.sourceStatus === 'verified' &&
    property.priceFrom != null &&
    Boolean(property.currency) &&
    Boolean(property.images[0]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      canEmitListing
        ? {
            '@type': 'RealEstateListing',
            name: property.title,
            image: property.images[0],
            address: {
              '@type': 'PostalAddress',
              addressLocality: property.city,
              ...(meaningful(property.district) ? { addressRegion: property.district } : {}),
              addressCountry: property.country,
            },
            offers: {
              '@type': 'Offer',
              price: property.priceFrom,
              priceCurrency: property.currency,
            },
          }
        : {
            '@type': 'WebPage',
            name: `${property.title} — ${property.city}, ${property.country}`,
            url: `${siteConfig.seo.url}/properties/${property.slug}`,
            ...(meaningful(property.summary) ? { description: property.summary } : {}),
          },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: b.name,
          item: b.item,
        })),
      },
    ],
  };

  const detailRows: { label: string; value: string }[] = [
    { label: 'Property type', value: property.propertyType },
    { label: 'Stage', value: property.stage },
    { label: 'Unit mix', value: meaningful(property.unitMix) ? property.unitMix : 'Details available on request' },
    { label: 'Area range', value: meaningful(property.areaRange) ? property.areaRange : 'Details available on request' },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Draft / placeholder notice */}
      {isDraft ? (
        <p
          role="status"
          className="border-b border-[var(--line)] bg-[#FDEFD8] px-6 py-3 text-center text-[11px] font-bold uppercase tracking-[0.16em] text-ink"
        >
          Details subject to confirmation. Last verified: {formatVerifiedDate(property.lastVerifiedAt)}.
        </p>
      ) : null}

      {/* 1) Breadcrumb hero */}
      <section className="bg-night px-6 pb-16 pt-36 text-paper md:pb-20 md:pt-44">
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
                <Link href="/properties" className="transition-colors hover:text-[#7FD1AE]">
                  Properties
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/properties?destination=${property.marketId}`}
                  className="transition-colors hover:text-[#7FD1AE]"
                >
                  {marketLabel}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[#7FD1AE]">
                {property.title}
              </li>
            </ol>
          </nav>
          <p className="ax-eyebrow text-[#7FD1AE]">
            {property.propertyType} · {property.stage}
          </p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            {property.title}
          </h1>
          <p className="mt-4 inline-flex items-center gap-2 text-base text-white/75">
            <MapPin className="h-4 w-4 text-[#7FD1AE]" aria-hidden="true" />
            {property.city}
            {meaningful(property.district) ? ` · ${property.district}` : ''} · {property.country}
          </p>
        </div>
      </section>

      <section className="bg-paper py-16 md:py-24" aria-labelledby="detail-title">
        <div className="ax-container grid gap-10 lg:grid-cols-12">
          <h2 id="detail-title" className="sr-only">
            {property.title} details
          </h2>

          {/* 2) Gallery — primary image with hover swap to the record's second image */}
          <div className="group relative aspect-[4/3] overflow-hidden rounded-[16px] bg-[var(--card)] lg:col-span-8">
            <Image
              src={property.images[0]}
              alt={property.title}
              fill
              priority
              placeholder="blur"
              blurDataURL={BLUR_DATA_URI}
              sizes="(max-width:768px) 100vw, 66vw"
              className={
                property.images[1]
                  ? 'object-cover transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-0'
                  : 'object-cover'
              }
            />
            {property.images[1] ? (
              <Image
                src={property.images[1]}
                alt=""
                fill
                placeholder="blur"
                blurDataURL={BLUR_DATA_URI}
                sizes="(max-width:768px) 100vw, 66vw"
                className="scale-[1.03] object-cover opacity-0 transition-all duration-700 group-hover:scale-100 group-hover:opacity-100"
              />
            ) : null}
            <span className="absolute start-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-ink">
              {property.stage}
            </span>
          </div>

          {/* 3 + 10) Summary card — sticky sidebar on desktop */}
          <aside className="lg:col-span-4 lg:row-span-2" aria-label="Property summary and enquiry">
            <div className="rounded-[16px] border border-[var(--line)] bg-paper-2 p-7 lg:sticky lg:top-28">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                {property.city} · {property.country}
              </p>
              <h3 className="mt-3 font-display text-[28px] font-light leading-tight text-ink">{property.title}</h3>

              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-2">Property type</dt>
                  <dd className="font-semibold text-ink">{property.propertyType}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-2">Stage</dt>
                  <dd>
                    <span className="rounded-full bg-[var(--card)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-ink">
                      {property.stage}
                    </span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-2">Unit mix</dt>
                  <dd className="text-right font-semibold text-ink">
                    {meaningful(property.unitMix) ? property.unitMix : 'Details available on request'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-2">Area range</dt>
                  <dd className="text-right font-semibold text-ink">
                    {meaningful(property.areaRange) ? property.areaRange : 'Details available on request'}
                  </dd>
                </div>
              </dl>

              <p className="mt-6 border-t border-[var(--line)] pt-5 font-display text-[24px] font-light text-ink">
                {price ?? 'Price on request'}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-2">
                <BadgeCheck className="h-3.5 w-3.5 text-brand-green" aria-hidden="true" />
                Last verified {formatVerifiedDate(property.lastVerifiedAt)}
              </p>
              {property.sourceStatus === 'subject-to-confirmation' ? (
                <p className="mt-1 text-xs text-ink-2">Subject to confirmation</p>
              ) : null}

              <div className="mt-7 space-y-3 [&>button]:w-full">
                <PropertyEnquiryCTA projectName={property.title} market={property.marketId} />
                <AdvisorCTA />
                {whatsappHref ? (
                  <a href={whatsappHref} target="_blank" rel="noreferrer" className="ax-btn ax-btn-glass w-full !text-ink !border-[var(--line)]">
                    <MessageCircle className="h-4 w-4" /> WhatsApp Us
                  </a>
                ) : null}
              </div>
            </div>
          </aside>

          {/* 4) Details — only what the record supplies */}
          <div className="lg:col-span-8">
            <p className="ax-eyebrow text-brand-blue-deep">DETAILS</p>
            <h3 className="mt-4 font-display text-[28px] font-light leading-tight text-ink">
              About this <em className="italic text-brand-teal">property</em>
            </h3>
            {meaningful(property.summary) ? (
              <p className="mt-4 max-w-3xl leading-relaxed text-ink-2">{property.summary}</p>
            ) : (
              <p className="mt-4 max-w-3xl leading-relaxed text-ink-2">Details available on request.</p>
            )}
            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              {detailRows.map((row) => (
                <div key={row.label} className="rounded-[12px] border border-[var(--line)] bg-paper-2 px-5 py-4">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">{row.label}</dt>
                  <dd className="mt-1.5 text-sm font-semibold text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>

            {/* 5) Seller / developer — only when a real value is supplied */}
            {meaningful(property.sellerOrDeveloper) ? (
              <div className="mt-10">
                <p className="ax-eyebrow text-brand-blue-deep">Seller / developer — as provided by local partner</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{property.sellerOrDeveloper}</p>
              </div>
            ) : null}

            {/* 6) Location — text only; no map link exists in the contract */}
            <div className="mt-10">
              <p className="ax-eyebrow text-brand-blue-deep">LOCATION</p>
              <p className="mt-3 inline-flex items-center gap-2 text-sm leading-relaxed text-ink-2">
                <MapPin className="h-4 w-4 shrink-0 text-brand-teal" aria-hidden="true" />
                {property.city}
                {meaningful(property.district) ? ` · ${property.district}` : ''} · {property.country} ({marketLabel})
              </p>
            </div>
          </div>
        </div>

        {/* 9) Disclaimer */}
        <div className="ax-container mt-14">
          <p className="max-w-4xl text-[11px] leading-relaxed text-ink-2">{siteConfig.brand.disclaimer}</p>
        </div>
      </section>

      {/* 7) Resources strip — the two buyer resources (Company Profile lives on /properties) */}
      <section className="bg-paper-2 py-16 md:py-20" aria-labelledby="detail-resources-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">BUYER &amp; INVESTOR RESOURCES</p>
          <h2
            id="detail-resources-title"
            className="ax-h2 mt-5 font-display text-[34px] font-light leading-tight text-ink"
          >
            Buyer <em className="italic text-brand-teal">Resources</em>
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {detailResources.map((r) => {
              const available = typeof r.href === 'string' && r.href.length > 0;
              return (
                <article key={r.title} className="flex flex-col rounded-[16px] border border-[var(--line)] bg-paper p-7">
                  <h3 className="font-display text-[24px] font-light leading-tight text-ink">{r.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-2">{r.description}</p>
                  <div className="mt-6">
                    {available ? (
                      <a href={r.href ?? '#'} className="ax-btn ax-btn-dark !h-11" download>
                        Download Guide <Download className="h-4 w-4" />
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

      {/* 8) Related properties — same market, only when at least 3 exist */}
      {related.length >= 3 ? (
        <section className="bg-paper py-16 md:py-24" aria-labelledby="related-title">
          <div className="ax-container">
            <p className="ax-eyebrow text-brand-blue-deep">RELATED PROPERTIES</p>
            <h2
              id="related-title"
              className="ax-h2 mt-5 font-display text-[34px] font-light leading-tight text-ink"
            >
              More in <em className="italic text-brand-teal">{marketLabel}</em>
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {related.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
