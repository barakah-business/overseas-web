import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';
import Link from 'next/link';
import { ArrowUpRight, Download } from 'lucide-react';
import { getServicePrinciples, getResources } from '@/src/server/queries';
import { siteConfig } from '@/config/site';
import PartnerCTA from '@/components/PartnerCTA';
import AdvisorCTA from '@/components/AdvisorCTA';

/**
 * PARTNERSHIPS — /partnerships.
 *
 * Copy provenance:
 *  - Verbatim: hero positioning sentence (servicePrinciples contract);
 *    Company Profile title/description (H11 resources contract).
 *  - Editorial (no supplied pathway document exists in the repo):
 *    pathway descriptions and process steps, assembled only from the
 *    service principles above. No partner names/logos, no commercial
 *    terms or rates, no timelines, and no login/portal UI of any kind —
 *    enquiries go through the advisor form with the purpose prefilled
 *    ('Brokers' for the broker/referral pathway, 'Partnerships' elsewhere).
 *  - Company Profile PDF: href is null in the contract → rendered as
 *    "Available on request", never as a download link.
 */

const TITLE = 'Partnerships | Overseas Property & Business Consultants';
const DESCRIPTION =
  'Partner with Overseas Property & Business Consultants as a developer or project owner, or as a broker or referral partner. We advise and facilitate; confirmed scope and next steps are agreed in writing, with no obligation implied.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/partnerships' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/partnerships',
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
      url: `${siteConfig.seo.url}/partnerships`,
      description: DESCRIPTION,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.seo.url },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Partnerships',
          item: `${siteConfig.seo.url}/partnerships`,
        },
      ],
    },
  ],
};

const developerPoints = [
  {
    heading: 'How partnership works',
    text: 'Selected projects are discussed with clients on the basis of information confirmed with the relevant seller or developer — prices, availability and documents are confirmed at source, not taken from listings at face value.',
  },
  {
    heading: 'What we do',
    text: 'We advise and facilitate: coordinate property presentations and viewings, support negotiation discussions and transaction milestones, and keep confirmed and unconfirmed items clearly separated.',
  },
  {
    heading: 'What you provide',
    text: 'Current pricing, availability and supporting documents for the opportunities you would like discussed, so details can be confirmed before any client relies on them.',
  },
];

const brokerPoints = [
  {
    heading: 'How referrals are handled',
    text: 'Send an enquiry below with the purpose set to Brokers and tell us about the referral. We agree scope and next steps with you in writing before anything proceeds.',
  },
  {
    heading: 'What happens next',
    text: 'An advisor confirms the markets and opportunities involved, what information is needed, and the exact next step — costs and documents included where relevant.',
  },
  {
    heading: 'Commercial terms',
    text: 'Any commercial terms are confirmed in writing before a referral proceeds. No rates are published on this page.',
  },
];

const processSteps = [
  {
    title: 'Enquiry',
    text: 'Tell us who you are, the markets you work in, and the projects or referrals you would like to discuss.',
  },
  {
    title: 'Introductory call',
    text: 'We talk through fit, scope, and how a project discussion or referral would proceed.',
  },
  {
    title: 'Verification',
    text: 'Details are confirmed with the relevant parties. Nothing is published or relied on until it is confirmed.',
  },
  {
    title: 'Onboarding',
    text: 'Agreed scope and next steps are confirmed in writing before any work begins.',
  },
];

export default async function PartnershipsPage() {
  const [servicePrinciples, resources] = await Promise.all([getServicePrinciples(), getResources()]);
  const positioning = servicePrinciples[1]?.text;
  const companyProfile = resources.find((r) => r.title === 'Company Profile');
  const profileAvailable = typeof companyProfile?.href === 'string' && companyProfile.href.length > 0;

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
                Partnerships
              </li>
            </ol>
          </nav>
          <p className="ax-eyebrow text-[#7FD1AE]">PARTNERSHIPS</p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Partner <em className="italic text-[#7FD1AE]">With Us</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75 md:text-lg">
            {positioning} We work with developers, project owners, brokers and referral partners across
            Türkiye, Dubai, the UAE and the United Kingdom — agreeing scope and next steps in writing
            before anything proceeds.
          </p>
        </div>
      </section>

      {/* 2) Two pathways */}
      <section className="bg-paper py-24 md:py-32" aria-labelledby="pathways-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">TWO WAYS TO WORK WITH US</p>
          <h2
            id="pathways-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            Developers, Project Owners, Brokers <em className="italic text-brand-teal">and Referral Partners</em>
          </h2>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {/* Developer / project-owner pathway */}
            <article className="flex flex-col rounded-[16px] border border-[var(--line)] bg-paper-2 p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                Developer / Project Owner
              </p>
              <h3 className="mt-3 font-display text-[28px] font-light leading-tight text-ink">
                For Developers &amp; Project Owners
              </h3>
              <div className="mt-6 flex-1 space-y-5">
                {developerPoints.map((point) => (
                  <div key={point.heading}>
                    <h4 className="text-sm font-bold text-ink">{point.heading}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{point.text}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <PartnerCTA subject="Partnerships" variant="dark" />
              </div>
            </article>

            {/* Broker / referral partner pathway */}
            <article className="flex flex-col rounded-[16px] border border-[var(--line)] bg-paper-2 p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                Broker / Referral Partner
              </p>
              <h3 className="mt-3 font-display text-[28px] font-light leading-tight text-ink">
                For Brokers &amp; Referral Partners
              </h3>
              <div className="mt-6 flex-1 space-y-5">
                {brokerPoints.map((point) => (
                  <div key={point.heading}>
                    <h4 className="text-sm font-bold text-ink">{point.heading}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{point.text}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <PartnerCTA subject="Brokers" variant="dark" />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3) Process steps — no timelines */}
      <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="process-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">HOW IT WORKS</p>
          <h2
            id="process-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            From Enquiry to <em className="italic text-brand-teal">Onboarding</em>
          </h2>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {processSteps.map((step, i) => (
              <li key={step.title} className="relative border-t-2 border-brand-teal/50 pt-5">
                <span className="font-display text-[15px] italic tabular-nums text-brand-teal">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 font-display text-[20px] font-light leading-tight text-ink">{step.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-2">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4) Partner resources — Company Profile (H11) */}
      {companyProfile ? (
        <section className="bg-paper py-24 md:py-32" aria-labelledby="resources-title">
          <div className="ax-container">
            <p className="ax-eyebrow text-brand-blue-deep">PARTNER RESOURCES</p>
            <h2
              id="resources-title"
              className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
            >
              Resources for <em className="italic text-brand-teal">Partners</em>
            </h2>
            <article className="mt-10 flex flex-col rounded-[16px] border border-[var(--line)] bg-paper-2 p-8 md:flex-row md:items-center md:justify-between md:gap-10">
              <div className="max-w-2xl">
                <h3 className="font-display text-[26px] font-light leading-tight text-ink">{companyProfile.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{companyProfile.description}</p>
              </div>
              <div className="mt-6 shrink-0 md:mt-0">
                {profileAvailable ? (
                  <a href={companyProfile.href ?? '#'} className="ax-btn ax-btn-dark !h-11" download>
                    View Company Profile <Download className="h-4 w-4" />
                  </a>
                ) : (
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-ink-2">
                    Available on request <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </p>
                )}
              </div>
            </article>
          </div>
        </section>
      ) : null}

      {/* 5) CTA band */}
      <section className="bg-night px-6 py-20 text-paper md:py-28" aria-labelledby="cta-title">
        <div className="ax-container">
          <h2
            id="cta-title"
            className="ax-h2 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em]"
          >
            Start with a <em className="italic text-[#7FD1AE]">Conversation</em>
          </h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-white/70">
            Tell us who you are and how you would like to work together. We’ll confirm the scope and the exact
            next step in writing.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 [&>button]:w-auto">
            <PartnerCTA subject="Partnerships" variant="glass" />
            <AdvisorCTA />
          </div>
        </div>
      </section>

      {/* 6) Disclaimer — enquiries handled directly; no self-serve account area exists */}
      <section className="bg-paper-2 py-16 md:py-20" aria-labelledby="disclaimer-title">
        <div className="ax-container">
          <h2 id="disclaimer-title" className="sr-only">
            Partnership enquiries and disclaimer
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-ink-2">
            Partnership enquiries are handled directly by our advisory team through the enquiry form on this
            page — there is no self-serve partner account area. Select “Become a Partner” above, or “Speak to an
            Advisor” above, and tell us how you would like to work together.
          </p>
          <p className="mt-5 max-w-4xl text-[11px] leading-relaxed text-ink-2">{siteConfig.brand.disclaimer}</p>
        </div>
      </section>
    </>
  );
}
