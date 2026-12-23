import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getMarkets, getTourMarkets } from '@/src/server/queries';
import { siteConfig } from '@/config/site';

/**
 * DESTINATIONS — /destinations (index; /destinations/[slug] detail pages
 * are a later prompt — card links already map to those future URLs,
 * matching the homepage MarketSelector).
 *
 * Copy provenance:
 *  - Hero eyebrow/heading/body: H03 verbatim (see MarketSelector).
 *  - Cards: H03 `summary` copy + contract `cities` lists, verbatim.
 *  - Regional panels: H05 eyebrow/heading/body verbatim (see
 *    SpaceGlobeTour); panel eyebrow/copy verbatim from the markets
 *    contract (`panelEyebrow` / `panelCopy`, tour order).
 *  - Greece is 'coming-soon' with an empty cities list: no cities, no
 *    property/destination links, CTA rendered disabled.
 *  - No counts are shown anywhere on this page.
 */

const TITLE = 'Destinations | Overseas Property & Business Consultants';
const DESCRIPTION =
  'Explore our advisory coverage across Türkiye, Dubai, the UAE and the United Kingdom, with Greece coming soon. Compare destinations, cities in coverage and local market perspectives before your next overseas property decision.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/destinations' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/destinations',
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

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: TITLE,
      url: `${siteConfig.seo.url}/destinations`,
      description: DESCRIPTION,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.seo.url },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Destinations',
          item: `${siteConfig.seo.url}/destinations`,
        },
      ],
    },
  ],
};

export default async function DestinationsPage() {
  const [markets, tourMarkets] = await Promise.all([getMarkets(), getTourMarkets()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1) Hero — H03 verbatim */}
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
                Destinations
              </li>
            </ol>
          </nav>
          <p className="ax-eyebrow text-[#7FD1AE]">EXPLORE OUR MARKETS</p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Four Destinations. One <em className="italic text-[#7FD1AE]">International Advisory Partner.</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75 md:text-lg">
            Every property market has its own ownership framework, transaction process, costs and
            investment characteristics. Explore the destinations we cover and compare opportunities
            based on your objectives.
          </p>
        </div>
      </section>

      {/* 2) Destination cards — H03 copy + contract city lists */}
      <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="destination-cards-title">
        <div className="ax-container">
          <h2 id="destination-cards-title" className="sr-only">
            Our destinations
          </h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {markets.map((m) => {
              const comingSoon = m.status === 'coming-soon';
              return (
                <article
                  key={m.id}
                  className="group relative flex flex-col overflow-hidden rounded-[16px] border border-[var(--line)] bg-paper"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={m.heroImage}
                      alt={m.label}
                      fill
                      sizes="(max-width:768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-reveal group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F2A]/75 via-black/10 to-transparent" aria-hidden="true" />
                    {comingSoon ? (
                      <span className="absolute start-4 top-4 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                        Coming soon
                      </span>
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <h3 className="font-display text-[28px] font-light leading-tight">{m.label}</h3>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-sm leading-relaxed text-ink-2">{m.summary}</p>
                    {m.cities.length > 0 ? (
                      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`Cities in coverage in ${m.label}`}>
                        {m.cities.map((city) => (
                          <li
                            key={city}
                            className="rounded-full bg-[var(--card)] px-2.5 py-1 text-[11px] font-semibold text-ink"
                          >
                            {city}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="mt-auto pt-6">
                      {comingSoon ? (
                        <span
                          aria-disabled="true"
                          className="inline-flex cursor-not-allowed items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-2/60"
                        >
                          Coming soon <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      ) : (
                        <Link
                          href={`/destinations/${m.slug}`}
                          className="group/link inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep"
                        >
                          <span className="link-line">{m.ctaLabel}</span>
                          <ArrowUpRight className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3) Regional panels — H05 verbatim, tour order */}
      <section className="bg-night py-24 text-paper md:py-32" aria-labelledby="regional-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-[#7FD1AE]">OUR DESTINATIONS</p>
          <h2
            id="regional-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em]"
          >
            Local Market Perspectives. <em className="italic text-[#7FD1AE]">International Access.</em>
          </h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-white/70">
            Our advisory network is designed to help clients compare selected property markets through
            relevant local information and professional connections. Service scope and local
            representation differ by destination.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {tourMarkets.map((m) => {
              const comingSoon = m.status === 'coming-soon';
              return (
                <article
                  key={m.id}
                  className={`overflow-hidden rounded-[16px] border border-white/12 bg-white/[0.06] ${
                    comingSoon ? 'opacity-80' : ''
                  }`}
                >
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image src={m.heroImage} alt={m.label} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F2A]/70 via-transparent to-transparent" aria-hidden="true" />
                    {comingSoon ? (
                      <span className="absolute start-4 top-4 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                        Coming soon
                      </span>
                    ) : null}
                  </div>
                  <div className="p-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7FD1AE]">{m.panelEyebrow}</p>
                    <h3 className="mt-2 font-display text-[30px] font-light leading-tight">{m.label}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/65">{m.panelCopy}</p>
                    <div className="mt-6">
                      {comingSoon ? (
                        <span
                          aria-disabled="true"
                          className="inline-flex cursor-not-allowed items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40"
                        >
                          Coming soon <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      ) : (
                        <Link
                          href={`/properties?destination=${m.id}`}
                          className="group/panel inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7FD1AE]"
                        >
                          <span className="link-line">View Market Properties</span>
                          <ArrowUpRight
                            className="h-4 w-4 transition-transform group-hover/panel:translate-x-0.5 group-hover/panel:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* 5) Disclaimer microcopy (footer renders below, per layout) */}
          <p className="mt-12 max-w-4xl text-[11px] leading-relaxed text-white/50">{siteConfig.brand.disclaimer}</p>
        </div>
      </section>
    </>
  );
}
