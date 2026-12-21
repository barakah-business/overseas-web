'use client';

import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import Image from 'next/image';
import { investorDownloads } from '@/data/content';
import { siteConfig } from '@/config/site';

const BG =
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2400&auto=format&fit=crop';

const steps = [
  { n: '01', title: 'Choose a market & project', text: 'Filter 28 developments by country, stage and starting price.' },
  { n: '02', title: 'Speak with an advisor', text: 'A dedicated advisor walks payment plans, fees and timelines with you.' },
  { n: '03', title: 'Reserve & follow progress', text: 'Reserve in days, then track construction milestones from your portal.' },
];

/** "Invest with us" — dark photo section, 3D-tilted document books, 3 steps. */
export default function InvestCTA() {
  const openInquiry = () =>
    window.dispatchEvent(new CustomEvent('ax:open-inquiry', { detail: { subject: 'Sales' } }));

  return (
    <section id="invest" className="relative overflow-hidden bg-night py-24 text-[#f5f2ec] md:py-36" aria-labelledby="invest-title">
      <div className="absolute inset-0" aria-hidden="true">
        <Image src={BG} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#121314]/92 via-[#121314]/62 to-[#121314]/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#121314] via-transparent to-[#121314]" />
      </div>

      <div className="ax-container relative">
        <div className="grid items-start gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p data-reveal className="ax-eyebrow text-gold-light">Invest with {siteConfig.brand.name}</p>
            <h2 id="invest-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em]">
              Real Estate Opportunities Across <em className="italic text-gold-light">Growing Markets</em>
            </h2>
            <p data-reveal className="mt-6 max-w-xl leading-relaxed text-white/72">
              Transparent payment plans, escrow-protected construction funding and quarterly progress
              reporting — across Doha, Muscat, Baghdad, Karachi and Tripoli.
            </p>
            <div data-reveal className="mt-9 flex flex-wrap gap-3">
              <button onClick={openInquiry} className="ax-btn ax-btn-gold">
                <ArrowUpRight className="h-4 w-4" />
                Speak to an advisor
              </button>
              <a href="#projects" className="ax-btn ax-btn-glass">
                <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                Explore projects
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
                      <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-gold-light">
                        {siteConfig.brand.fullName}
                      </span>
                      <span className="mt-1 block font-display text-[17px] leading-tight text-white">{d.title}</span>
                    </span>
                  </div>
                </div>
                <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-light">{d.tag}</p>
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
              <span className="font-display text-[44px] font-light italic leading-none text-gold-light">{s.n}</span>
              <h3 className="mt-4 font-display text-2xl">{s.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/62">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
