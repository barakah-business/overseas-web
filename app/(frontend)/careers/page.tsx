import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';
import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { getVacancies, getMarkets } from '@/src/server/queries';
import { siteConfig } from '@/config/site';
import CareersApplicationForm from '@/components/CareersApplicationForm';

/**
 * CAREERS — /careers.
 *
 * Copy provenance:
 *  - Hero intro: two A03 sentences verbatim from the About page (supplied
 *    tone: client relationships, responsible communication, structured
 *    process). No employee numbers, awards or office claims are stated.
 *  - Culture & values: three cards derived from A03/A06 supplied copy
 *    (Client Focus / Long-Term Relationships; Integrity / Clarity;
 *    Accountability) — no new values invented.
 *  - Vacancies render from @/data/careers (typed contract, currently
 *    empty): the page shows the factual empty state and a speculative
 *    application form. No roles, cities or departments are listed.
 *  - No contact email is supplied anywhere in config, so applications go
 *    through the on-page form rather than an email link; file uploads
 *    are not accepted (no secure endpoint) — a CV/portfolio link field
 *    is used instead.
 *  - JSON-LD: WebPage + BreadcrumbList; JobPosting nodes are emitted
 *    only for real vacancy records (none exist yet).
 */

const TITLE = 'Careers | Overseas Property & Business Consultants';
const DESCRIPTION =
  'Careers at Overseas Property & Business Consultants: client relationships, responsible communication and a structured process. No roles are open right now — register your interest with a speculative application.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/careers' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/careers',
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

function buildJsonLd(vacancies: Awaited<ReturnType<typeof getVacancies>>, markets: Awaited<ReturnType<typeof getMarkets>>) {
  const marketById = (id: string) => markets.find((m) => m.id === id);
  return {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: TITLE,
      url: `${siteConfig.seo.url}/careers`,
      description: DESCRIPTION,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.seo.url },
        { '@type': 'ListItem', position: 2, name: 'Careers', item: `${siteConfig.seo.url}/careers` },
      ],
    },
    ...vacancies.map((v) => {
      const market = marketById(v.marketId);
      return {
        '@type': 'JobPosting',
        title: v.title,
        description: v.summary,
        hiringOrganization: {
          '@type': 'Organization',
          name: siteConfig.brand.fullName,
          sameAs: siteConfig.seo.url,
        },
        ...(market
          ? {
              jobLocation: {
                '@type': 'Place',
                address: { '@type': 'PostalAddress', addressLocality: market.label, addressCountry: market.label },
              },
            }
          : {}),
      };
    }),
  ],
  };
}

/** Derived from A03/A06 supplied copy — see header provenance note. */
const values = [
  {
    title: 'Client Relationships',
    text: 'Understand the client’s goals and provide relevant information without pressure, building long-term relationships beyond the initial introduction.',
  },
  {
    title: 'Responsible Communication',
    text: 'Communicate honestly, disclose relevant information and explain details, fees and uncertainties in plain language — avoiding claims that cannot be substantiated.',
  },
  {
    title: 'Structured Process',
    text: 'Keep communication, documentation and follow-up organised, with clear information and a structured process for every enquiry.',
  },
];

export default async function CareersPage() {
  const [vacancies, markets] = await Promise.all([getVacancies(), getMarkets()]);
  const marketById = (id: string) => markets.find((m) => m.id === id);
  const jsonLd = buildJsonLd(vacancies, markets);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1) Hero */}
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
                Careers
              </li>
            </ol>
          </nav>
          <p className="ax-eyebrow text-[#7FD1AE]">CAREERS</p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Careers at <em className="italic text-[#7FD1AE]">Overseas Property &amp; Business Consultants</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75 md:text-lg">
            Our work is shaped by client relationships, destination knowledge and coordination with relevant
            property and professional partners. We aim to support each enquiry with clear information,
            responsible communication and a structured process.
          </p>
        </div>
      </section>

      {/* 2) Culture & values */}
      <section className="bg-paper py-24 md:py-32" aria-labelledby="values-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">CULTURE &amp; VALUES</p>
          <h2
            id="values-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            How We Work, <em className="italic text-brand-teal">Every Day</em>
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {values.map((v, i) => (
              <article key={v.title} className="rounded-[16px] border border-[var(--line)] bg-paper-2 p-7">
                <p className="font-display text-[15px] italic tabular-nums text-brand-teal">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-3 font-display text-[24px] font-light leading-tight text-ink">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3) Open positions — from the typed contract; empty state when none */}
      <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="roles-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">OPEN POSITIONS</p>
          <h2
            id="roles-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            Current <em className="italic text-brand-teal">Opportunities</em>
          </h2>

          {vacancies.length === 0 ? (
            <div className="mt-10 rounded-[16px] border border-dashed border-[var(--line)] bg-paper px-6 py-14 text-center">
              <p className="mx-auto max-w-md font-display text-[26px] font-light leading-snug text-ink">
                No open roles right now. Send a speculative application.
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-2">
                Roles are published here when they open. Meanwhile, share your details and a link to your CV or
                portfolio using the form below and we’ll be in touch if a suitable opportunity comes up.
              </p>
              <div className="mt-7 flex justify-center">
                <a href="#apply" className="ax-btn ax-btn-brand">
                  Go to application form <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {vacancies.map((v) => {
                const market = marketById(v.marketId);
                return (
                  <article
                    key={v.id}
                    className="flex flex-col rounded-[16px] border border-[var(--line)] bg-paper p-7"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                      {v.department ?? 'Role'}
                    </p>
                    <h3 className="mt-3 font-display text-[26px] font-light leading-tight text-ink">{v.title}</h3>
                    {market ? (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink-2">
                        <MapPin className="h-4 w-4 text-brand-teal" aria-hidden="true" /> {market.label}
                      </p>
                    ) : null}
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-2">{v.summary}</p>
                    <a
                      href="#apply"
                      className="group mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep"
                    >
                      <span className="link-line">Apply below</span>
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4) Application form + 5) privacy consent (inside the form) */}
      <section id="apply" className="scroll-mt-28 bg-paper py-24 md:py-32" aria-labelledby="apply-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">SPECULATIVE APPLICATION</p>
          <h2
            id="apply-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            Register Your <em className="italic text-brand-teal">Interest</em>
          </h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-ink-2">
            No role matches right now? Send a speculative application instead. Please don’t upload files here —
            paste a link to your CV or portfolio.
          </p>
          <div className="mt-10 max-w-3xl">
            <CareersApplicationForm markets={markets} />
          </div>

          {/* 6) Disclaimer microcopy */}
          <p className="mt-10 max-w-4xl text-[11px] leading-relaxed text-ink-2">{siteConfig.brand.disclaimer}</p>
        </div>
      </section>
    </>
  );
}
