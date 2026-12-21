'use client';

import { ArrowUpRight, Handshake } from 'lucide-react';
import { brandConfig } from '@/config/brand';

/**
 * Partnerships + careers CTA band (night). “Become a Partner” is the only
 * partner route — no login route exists. Careers interest is routed to
 * the advisor form until roles are published.
 */
export default function PartnershipCta() {
  const openInquiry = (subject: string, projectName?: string) =>
    window.dispatchEvent(new CustomEvent('ax:open-inquiry', { detail: { subject, projectName } }));

  return (
    <section id="partnerships" className="relative scroll-mt-24 overflow-hidden bg-night py-24 text-paper md:py-32" aria-labelledby="partner-title">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -bottom-40 end-0 h-[420px] w-[640px] rounded-full bg-[radial-gradient(closest-side,rgba(14,155,120,.2),transparent)]" />
        <div className="absolute -top-32 start-0 h-[360px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(11,111,184,.22),transparent)]" />
      </div>

      <div className="ax-container relative grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p data-reveal className="ax-eyebrow text-[#7fd1ae]">Partnerships</p>
          <h2 id="partner-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em]">
            Work with us <em className="italic text-[#7fd1ae]">in your market</em>
          </h2>
          <p data-reveal className="mt-6 max-w-xl leading-relaxed text-paper/70">
            Coverage grows market by market — Türkiye, Dubai, the wider UAE and the United Kingdom today,
            Greece when ready. If you are a local property professional who can confirm availability, pricing
            and documentation properly, tell us about your market and specialty.
          </p>
          <div data-reveal className="mt-9 flex flex-wrap gap-3">
            <button onClick={() => openInquiry('Partnerships')} className="ax-btn ax-btn-teal">
              <Handshake className="h-4 w-4" aria-hidden="true" />
              Become a Partner
            </button>
            <button
              onClick={() => openInquiry('Sales')}
              className="ax-btn !h-[3.4rem] border border-paper/35 text-paper transition-colors hover:border-[#7fd1ae] hover:text-[#7fd1ae]"
            >
              Speak to an Advisor
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <aside data-reveal className="rounded-[14px] border border-white/12 bg-white/[0.05] p-6 backdrop-blur-sm lg:col-span-5">
          <h3 className="font-display text-[24px] font-light">Before any introduction</h3>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-paper/68">
            <li className="flex gap-3"><span className="mt-2 h-px w-5 shrink-0 bg-brand-teal" aria-hidden="true" /> Coverage areas and specialties agreed in writing.</li>
            <li className="flex gap-3"><span className="mt-2 h-px w-5 shrink-0 bg-brand-teal" aria-hidden="true" /> Availability, prices and documents confirmed at source — nothing is published unverified.</li>
            <li className="flex gap-3"><span className="mt-2 h-px w-5 shrink-0 bg-brand-teal" aria-hidden="true" /> Client introductions only after both sides have agreed how they will be handled.</li>
          </ul>
          <div id="careers" className="mt-7 scroll-mt-32 border-t border-white/10 pt-5">
            <p className="text-sm text-paper/60">
              <span className="font-semibold text-paper">Careers:</span> roles are published here when open.
              To register interest meanwhile,{' '}
              <button onClick={() => openInquiry('Careers')} className="link-line font-semibold text-[#7fd1ae]">
                send your details via the advisor form
              </button>
              .
            </p>
          </div>
        </aside>
      </div>

      <p className="ax-container relative mt-16 text-[11px] leading-relaxed text-paper/40">
        {brandConfig.disclaimer}
      </p>
    </section>
  );
}
