'use client';

import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import Image from 'next/image';
import { siteConfig } from '@/config/site';

const investorDownloads = [
  {
    tag: 'Buyer Resources',
    title: "International Property Buyer's Guide",
    description: 'How buying across borders works — stages, documents and the professionals involved, market by market.',
    image: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=1200&auto=format&fit=crop',
  },
  {
    tag: 'Buyer Resources',
    title: 'Overseas Property Checklist',
    description: 'The questions to confirm before reserving: title, charges, payment stages and exit practicalities.',
    image: 'https://images.unsplash.com/photo-1449157291145-7efd050a4d0e?q=80&w=1200&auto=format&fit=crop',
  },
];

const BG =
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2400&auto=format&fit=crop';

const steps = [
  { n: '01', title: 'Choose a market & property', text: 'Filter opportunities by destination and stage — guide prices are confirmed on enquiry.' },
  { n: '02', title: 'Speak with an advisor', text: 'A dedicated advisor walks confirmed payment plans, fees and timelines with you.' },
  { n: '03', title: 'Reserve & follow progress', text: 'Reserve once details are confirmed, then follow progress updates from your advisor.' },
];

/** Buyer & investor resources — dark photo section, 3D-tilted document books, 3 steps. */
export default function InvestCTA() {
  const openInquiry = () =>
    window.dispatchEvent(new CustomEvent('ax:open-inquiry', { detail: { subject: 'Sales' } }));

  return (
    <section id="invest" className="relative overflow-hidden bg-night py-24 text-[#f5f2ec] md:py-36" aria-labelledby="invest-title">
      <span id="partnerships" className="absolute -top-24" aria-hidden="true" />
      <div className="absolute inset-0" aria-hidden="true">
        <Image src={BG} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F2A]/92 via-[#0B1F2A]/62 to-[#0B1F2A]/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1F2A] via-transparent to-[#0B1F2A]" />
      </div>

      <div className="ax-container relative">
        <div className="grid items-start gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p data-reveal className="ax-eyebrow text-[#7FD1AE]">Buyer &amp; Investor Resources</p>
            <h2 id="invest-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em]">
              Prepare for Your Next <em className="italic text-[#7FD1AE]">Overseas Property Decision</em>
            </h2>
            <p data-reveal className="mt-6 max-w-xl leading-relaxed text-white/72">
              Practical guides and a dedicated advisor — so payment plans, fees and timelines are confirmed
              with the relevant parties before you commit, in Türkiye, Dubai, the wider UAE and the UK.
            </p>
            <div data-reveal className="mt-9 flex flex-wrap gap-3">
              <button onClick={openInquiry} className="ax-btn ax-btn-brand">
                <ArrowUpRight className="h-4 w-4" />
                Speak to an Advisor
              </button>
              <a href="#properties" className="ax-btn ax-btn-glass">
                <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                Explore Properties
              </a>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
            {investorDownloads.map((d, i) => (
              <article
                key={d.title}
                data-reveal
                className={`ax-doc-card rounded-[18px] border border-white/16 bg-white/[0.07] p-5 backdrop-blur-md ${i === 1 ? 'sm:translate-y-8' : ''}`}
              >
                <div className="ax-book-scene flex justify-center py-2">
                  <div className="ax-book relative aspect-[3/4] w-32 overflow-hidden">
                    <Image src={d.image} alt="" fill sizes="160px" className="object-cover" />
                    <span className="ax-book-spine" aria-hidden="true" />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/72 to-transparent p-3 pt-8">
                      <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-brand-green">
                        {siteConfig.brand.fullName}
                      </span>
                      <span className="mt-1 block font-display text-[17px] leading-tight text-white">{d.title}</span>
                    </span>
                  </div>
                </div>
                <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-green">{d.tag}</p>
                <h3 className="mt-1.5 font-display text-[22px] leading-snug">{d.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/62">{d.description}</p>
                <button
                  type="button"
                  className="ax-dl-pill mt-5 inline-flex items-center gap-2 rounded-full border border-white/35 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white"
                  aria-label={`Download ${d.title} (PDF)`}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
              </article>
            ))}
          </div>
        </div>

        <ol className="mt-24 grid gap-10 border-t border-white/14 pt-12 md:mt-32 md:grid-cols-3 md:gap-8">
          {steps.map((s) => (
            <li key={s.n} data-reveal className="relative">
              <span className="font-display text-[44px] font-light italic leading-none text-brand-green">{s.n}</span>
              <h3 className="mt-4 font-display text-2xl">{s.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/62">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
