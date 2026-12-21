'use client';

import { ArrowUpRight, ClipboardCheck, Compass, Eye, KeyRound, Scale } from 'lucide-react';

const services = [
  {
    icon: Compass,
    index: '01',
    title: 'Area & market guidance',
    text: 'Comparisons of the published cities in each market — character, connectivity, established residential areas — so a shortlist starts from evidence, not brochures.',
  },
  {
    icon: ClipboardCheck,
    index: '02',
    title: 'Opportunity shortlisting',
    text: 'Opportunities shared through partner coverage, matched to your criteria and budget range. Prices and availability are confirmed with the seller or developer before you proceed.',
  },
  {
    icon: Eye,
    index: '03',
    title: 'Viewings & local checks',
    text: 'Viewings and local checks arranged through authorised representatives in-market, with findings reported back plainly — including anything that has not yet been verified.',
  },
  {
    icon: Scale,
    index: '04',
    title: 'Professional introductions',
    text: 'Introductions to independent local professionals — conveyancing, notaries, tax and immigration specialists — so regulated advice comes from qualified, regulated people.',
  },
  {
    icon: KeyRound,
    index: '05',
    title: 'Completion guidance',
    text: 'A documented roadmap from shortlist to signature: documents, payment stages and handover steps explained in advance, in your language where possible.',
  },
];

/** Our Expertise — advisory services, with the advice boundary stated plainly. */
export default function ExpertiseSection() {
  return (
    <section id="expertise" className="scroll-mt-24 border-y border-[var(--line-soft)] bg-paper-2 py-24 md:py-32" aria-labelledby="expertise-title">
      <div className="ax-container">
        <div className="max-w-3xl">
          <p data-reveal className="ax-eyebrow text-brand-blue-deep">Our Expertise</p>
          <h2 id="expertise-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            Guidance at every step <em className="italic text-brand-teal">of the journey</em>
          </h2>
          <p data-reveal className="mt-5 max-w-xl leading-relaxed text-ink-2">
            Five services, one standard: nothing is presented as confirmed until the relevant seller,
            developer or authorised local representative has confirmed it.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <article
              key={s.index}
              data-reveal
              className="ax-service-card group relative rounded-[14px] border border-[var(--line-soft)] bg-paper p-6"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-teal/40 text-brand-blue-deep">
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-display text-lg italic text-brand-teal">{s.index}</span>
              </div>
              <h3 className="mt-5 font-display text-[24px] font-light leading-tight text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{s.text}</p>
              <span className="ax-service-arrow mt-6 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-ink" aria-hidden="true">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </article>
          ))}

          {/* Advisor tile */}
          <article data-reveal className="flex flex-col justify-between rounded-[14px] bg-night p-6 text-paper">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7fd1ae]">Not sure where to start?</p>
              <h3 className="mt-3 font-display text-[26px] font-light leading-tight">Tell us the destination — and what a good outcome looks like.</h3>
              <p className="mt-2 text-sm leading-relaxed text-paper/65">
                One conversation is enough to map the realistic options, costs to confirm and questions to ask.
              </p>
            </div>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))}
              className="ax-btn ax-btn-teal mt-7 !h-12 self-start"
            >
              Speak to an Advisor
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </article>
        </div>
      </div>
    </section>
  );
}
