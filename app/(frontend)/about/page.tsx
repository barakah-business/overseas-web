import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us | Overseas Property & Business Consultants',
  description:
    'Learn about Overseas Property & Business Consultants, our international property advisory approach, values and destination network across Türkiye, UAE, the UK and Greece.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About Us | Overseas Property & Business Consultants',
    description:
      'Learn about Overseas Property & Business Consultants, our international property advisory approach, values and destination network across Türkiye, UAE, the UK and Greece.',
    url: '/about',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | Overseas Property & Business Consultants',
    description:
      'Learn about Overseas Property & Business Consultants, our international property advisory approach, values and destination network across Türkiye, UAE, the UK and Greece.',
    images: [...DEFAULT_TWITTER_IMAGES],
  },
};

const principles = [
  {
    title: 'Integrity',
    text: 'Communicate honestly, disclose relevant information and avoid claims that cannot be substantiated.',
  },
  {
    title: 'Clarity',
    text: 'Explain property details, transaction steps, fees and uncertainties in plain language.',
  },
  {
    title: 'Professionalism',
    text: 'Work within our competence and involve appropriately qualified professionals where required.',
  },
  {
    title: 'Client Focus',
    text: "Understand the client's goals and provide relevant information without pressure.",
  },
  {
    title: 'Accountability',
    text: 'Keep communication, documentation and follow-up organised.',
  },
  {
    title: 'Long-Term Relationships',
    text: 'Support clients beyond the initial introduction where our agreed service scope allows.',
  },
];

const markets = [
  { title: 'Türkiye', text: 'Istanbul and selected coastal and urban destinations.' },
  { title: 'Dubai', text: 'Selected residential, luxury and commercial communities.' },
  { title: 'UAE', text: 'Selected Emirates beyond Dubai, subject to partner coverage.' },
  { title: 'United Kingdom', text: 'London and selected regional cities.' },
];

const explore = [
  { title: 'Our Expertise', text: 'Explore property advisory, acquisition support, investment assessment and ownership services.', href: '/expertise', cta: 'Explore Our Expertise' },
  { title: 'Our Destinations', text: 'Compare the markets and locations we cover.', href: '/destinations', cta: 'Explore Destinations' },
  { title: 'Partnerships', text: 'Learn how developers, brokers and professional partners can work with us.', href: '/partnerships', cta: 'Become a Partner' },
  { title: 'Properties', text: 'Browse current listings and featured opportunities.', href: '/properties', cta: 'View Properties' },
];

export default function AboutPage() {
  return (
    <>
      {/* A01 About hero */}
      <section className="bg-night px-6 pb-20 pt-36 text-paper md:pb-28 md:pt-44">
        <div className="ax-container">
          <p className="ax-eyebrow text-[#7FD1AE]">ABOUT OVERSEAS PROPERTY &amp; BUSINESS CONSULTANTS</p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Connecting People with <em className="italic text-[#7FD1AE]">Global Property Opportunities</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75 md:text-lg">
            Overseas Property &amp; Business Consultants helps individuals, families, investors and entrepreneurs explore selected property opportunities across Türkiye, the UAE, the United Kingdom and Greece. We bring together destination knowledge, property information and professional relationships to help clients make better-informed decisions about overseas ownership.
          </p>
        </div>
      </section>

      {/* A02 Founder / leadership message */}
      <section className="bg-paper py-24 md:py-32" aria-labelledby="founder-title">
        <div className="ax-container grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="ax-eyebrow text-brand-blue-deep">LEADERSHIP</p>
            <h2 id="founder-title" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
              Built Around Opportunity. <em className="italic text-brand-teal">Guided by Trust.</em>
            </h2>
          </div>
          <div className="lg:col-span-7">
            <div className="rounded-[16px] border border-[var(--line)] bg-paper-2 p-8" data-placeholder="true">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">[FOUNDER NAME], [TITLE] — CLIENT INPUT REQUIRED</p>
              <blockquote className="mt-5 font-display text-[24px] font-light leading-[1.45] text-ink">
                “Our objective is to make international property opportunities easier to understand and access. We believe buyers deserve clear information, realistic expectations and the right professional support before making a significant overseas commitment. Our focus is to build lasting relationships with clients, developers and local professionals across the markets we serve.”
              </blockquote>
              <p className="mt-5 text-xs leading-relaxed text-ink-2">
                Note: founder name, approved quote, designation and portrait are required before publication. This sample quote must not be published as an attributed statement until approved.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* A03 Track record */}
      <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="track-record-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">TRACK RECORD</p>
          <h2 id="track-record-title" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            A Track Record Built on <em className="italic text-brand-teal">Relationships</em>
          </h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-ink-2">
            Our work is shaped by client relationships, destination knowledge and coordination with relevant property and professional partners. We aim to support each enquiry with clear information, responsible communication and a structured process.
          </p>
          <p className="mt-8 rounded-[12px] border border-[var(--line)] bg-paper px-5 py-4 text-sm leading-relaxed text-ink-2" data-placeholder="true">
            Company statistics are not published until verified. Confirm founding year/company continuity, a defined and substantiated client-engagement metric, and active professional relationships with partner permission before adding statistic tiles.
          </p>
        </div>
      </section>

      {/* A04 Where we operate */}
      <section className="bg-paper py-24 md:py-32" aria-labelledby="operate-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">WHERE WE OPERATE</p>
          <h2 id="operate-title" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            An International Network Across <em className="italic text-brand-teal">Four Property Markets</em>
          </h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-ink-2">
            Our destination coverage includes Türkiye, Dubai, selected Emirates across the UAE and the United Kingdom. The availability of local representation, property inventory and services varies by market and is confirmed at the time of enquiry.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {markets.map((m) => (
              <article key={m.title} className="rounded-[16px] border border-[var(--line)] bg-paper-2 p-7">
                <h3 className="font-display text-[28px] font-light leading-tight text-ink">{m.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{m.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-xs leading-relaxed text-ink-2">Greece is a coming-soon market and is not listed as an active operating location until local partner coverage and inventory are confirmed.</p>
        </div>
      </section>

      {/* A05 Mission & vision */}
      <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="mission-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">MISSION &amp; VISION</p>
          <h2 id="mission-title" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            Clear Advice. Informed Decisions. <em className="italic text-brand-teal">Long-Term Relationships.</em>
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <article className="rounded-[16px] border border-[var(--line)] bg-paper p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">Our Vision</p>
              <p className="mt-4 font-display text-[24px] font-light leading-[1.45] text-ink">
                To become a trusted international property and business advisory partner connecting buyers and investors with meaningful opportunities across global real estate markets.
              </p>
            </article>
            <article className="rounded-[16px] border border-[var(--line)] bg-paper p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">Our Mission</p>
              <p className="mt-4 font-display text-[24px] font-light leading-[1.45] text-ink">
                To simplify overseas property decisions through transparent guidance, relevant market information, careful coordination and access to qualified local professionals.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* A06 Principles / values */}
      <section className="bg-paper py-24 md:py-32" aria-labelledby="principles-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">OUR PRINCIPLES</p>
          <h2 id="principles-title" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            The Principles Behind Every <em className="italic text-brand-teal">Client Relationship</em>
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {principles.map((p, i) => (
              <article key={p.title} className="rounded-[16px] border border-[var(--line)] bg-paper-2 p-7">
                <p className="font-display text-[15px] italic tabular-nums text-brand-teal">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-3 font-display text-[24px] font-light leading-tight text-ink">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* A07 Explore more */}
      <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="explore-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">EXPLORE MORE</p>
          <h2 id="explore-title" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            Discover How We Can Support <em className="italic text-brand-teal">Your Next Move</em>
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {explore.map((item) => (
              <article key={item.title} className="flex flex-col rounded-[16px] border border-[var(--line)] bg-paper p-7">
                <h3 className="font-display text-[28px] font-light leading-tight text-ink">{item.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-2">{item.text}</p>
                <Link href={item.href} className="mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                  <span className="link-line">{item.cta}</span> <ArrowUpRight className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/properties" className="ax-btn ax-btn-dark">View Properties <ArrowUpRight className="h-4 w-4" /></Link>
            <Link href="/partnerships" className="ax-btn ax-btn-brand">Become a Partner <ArrowUpRight className="h-4 w-4" /></Link>
            <Link href="/contact" className="ax-btn ax-btn-glass !text-ink !border-[var(--line)]">Contact Us <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
