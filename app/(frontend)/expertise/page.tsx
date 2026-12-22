import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { getServices, getJourneySteps } from '@/src/server/queries';
import { siteConfig } from '@/config/site';
import AdvisorCTA from '@/components/AdvisorCTA';

/**
 * OUR EXPERTISE — /expertise
 *
 * Copy provenance (see report in PR/commit notes):
 *  - H08 six disciplines + H09 five buyer-journey steps: verbatim, imported
 *    from the Prompt 0 data contracts (@/data/services, @/data/journey).
 *  - A01 stakeholder sentence in section 2: verbatim from the About hero.
 *  - H12 conversation copy in section 5: verbatim from the global footer.
 *  - Segment card descriptions + hero intro: editorial paraphrase assembled
 *    only from A01 / H08 / H09 supplied language — no invented personas,
 *    testimonials, statistics or team members.
 *  - Contact details: none supplied (siteConfig has no phone/email and
 *    whatsappHref is empty), so section 6 is omitted entirely rather than
 *    showing placeholders. The WhatsApp button renders only if a number
 *    is supplied via siteConfig.brand.whatsappHref.
 */

const TITLE = 'Our Expertise | Overseas Property & Business Consultants';
const DESCRIPTION =
  'Explore international property advisory from Overseas Property & Business Consultants — property advisory, acquisition and sales support, investment assessment and ownership coordination across Türkiye, the UAE and the United Kingdom, with Greece coming soon.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/expertise' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/expertise',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

/**
 * Service + BreadcrumbList JSON-LD. areaServed lists only the live markets;
 * Greece is named as coming soon in the description, not claimed as served.
 */
function buildJsonLd(serviceTypes: string[]) {
  return {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      name: 'Our Expertise — International Property Advisory',
      url: `${siteConfig.seo.url}/expertise`,
      description: DESCRIPTION,
      provider: {
        '@type': 'Organization',
        name: siteConfig.brand.fullName,
        url: siteConfig.seo.url,
      },
      areaServed: ['Türkiye', 'United Arab Emirates', 'United Kingdom'],
      serviceType: serviceTypes,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.seo.url },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Our Expertise',
          item: `${siteConfig.seo.url}/expertise`,
        },
      ],
    },
  ],
  };
}

/**
 * Stakeholder segments derived from the A01 sentence ("individuals,
 * families, investors and entrepreneurs"). Descriptions are deliberately
 * generic paraphrases of supplied A01/H08 language — no invented personas.
 */
const segments = [
  {
    title: 'Buyers',
    text: 'Individuals exploring selected property opportunities across Türkiye, the UAE, the United Kingdom and Greece.',
  },
  {
    title: 'Investors',
    text: 'Investors assessing selected opportunities with relevant market and property information.',
  },
  {
    title: 'Families',
    text: 'Families exploring selected destinations and property opportunities across our markets.',
  },
  {
    title: 'Entrepreneurs',
    text: 'Entrepreneurs exploring commercial property and selected business-entry opportunities through relevant local partners.',
  },
];

export default async function ExpertisePage() {
  const [disciplines, buyerJourney] = await Promise.all([getServices(), getJourneySteps()]);
  const jsonLd = buildJsonLd(disciplines.map((d) => d.title));
  const whatsappHref = siteConfig.brand.whatsappHref;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1) Hero — eyebrow + H1 from H08, intro assembled from H08/H09 fragments */}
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
                Our Expertise
              </li>
            </ol>
          </nav>
          <p className="ax-eyebrow text-[#7FD1AE]">OUR EXPERTISE</p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Guidance Across Your <em className="italic text-[#7FD1AE]">Overseas Property Journey</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75 md:text-lg">
            Understand destinations, locations, property categories and market considerations before
            shortlisting — with coordinated support from first consultation through to ownership
            support, where available.
          </p>
        </div>
      </section>

      {/* 2) Stakeholder segments — A01 language */}
      <section className="bg-paper py-24 md:py-32" aria-labelledby="segments-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">WHO WE WORK WITH</p>
          <h2
            id="segments-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            For Individuals, Families, Investors <em className="italic text-brand-teal">and Entrepreneurs</em>
          </h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-ink-2">
            Overseas Property &amp; Business Consultants helps individuals, families, investors and
            entrepreneurs explore selected property opportunities across Türkiye, the UAE, the United
            Kingdom and Greece.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {segments.map((s, i) => (
              <article key={s.title} className="rounded-[16px] border border-[var(--line)] bg-paper-2 p-7">
                <p className="font-display text-[15px] italic tabular-nums text-brand-teal">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-3 font-display text-[24px] font-light leading-tight text-ink">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3) Advisory capabilities — six H08 disciplines, verbatim */}
      <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="capabilities-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">OUR EXPERTISE</p>
          <h2
            id="capabilities-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            Guidance Across Your <em className="italic text-brand-teal">Overseas Property Journey</em>
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {disciplines.map((d, i) => (
              <article key={d.title} className="rounded-[16px] border border-[var(--line)] bg-paper p-7">
                <p className="font-display text-[15px] italic tabular-nums text-brand-teal">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-3 font-display text-[24px] font-light leading-tight text-ink">{d.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{d.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4) Approach / process — five H09 buyer-journey steps, verbatim */}
      <section className="bg-paper py-24 md:py-32" aria-labelledby="process-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">A STRUCTURED APPROACH</p>
          <h2
            id="process-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            From First Enquiry to <em className="italic text-brand-teal">Informed Ownership</em>
          </h2>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {buyerJourney.map((s) => (
              <li key={s.number} className="relative border-t-2 border-brand-teal/50 pt-5">
                <span className="font-display text-[15px] italic tabular-nums text-brand-teal">
                  {String(s.number).padStart(2, '0')}
                </span>
                <h3 className="mt-2 font-display text-[20px] font-light leading-tight text-ink">{s.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-2">{s.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5) Conversation CTA — H12 copy verbatim; WhatsApp only if a number is supplied */}
      <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="cta-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">START A CONVERSATION</p>
          <h2
            id="cta-title"
            className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            Your Next Property Decision Can Start with a{' '}
            <em className="italic text-brand-teal">Conversation.</em>
          </h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-ink-2">
            Share your preferred destination, budget and property requirements. Our team will help you
            understand the available options and the next steps.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <AdvisorCTA />
            {whatsappHref ? (
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="ax-btn ax-btn-glass !text-ink !border-[var(--line)]">
                <MessageCircle className="h-4 w-4" />
                WhatsApp Us
              </a>
            ) : null}
            <Link href="/properties" className="ax-btn ax-btn-dark">
              Explore Properties <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-8 max-w-3xl text-xs leading-relaxed text-ink-2">{siteConfig.brand.disclaimer}</p>
        </div>
      </section>

      {/* 6) Contact details — omitted entirely: no phone/email/WhatsApp supplied. */}
    </>
  );
}
