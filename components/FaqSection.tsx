'use client';

import { useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'Are you the seller of the properties shown?',
    a: 'No. Overseas Property & Business Consultants is an advisory and facilitation business. We discuss opportunities shared through partner coverage, and every detail — price, availability, payment plan and completion date — is confirmed with the relevant seller, developer or authorised local representative before you commit.',
  },
  {
    q: 'Why does everything say “Price on request” and “Subject to confirmation”?',
    a: 'Because availability and pricing change, and we do not publish figures we have not verified. When you enquire, an advisor confirms the current position for that specific opportunity and tells you exactly what has — and has not — been verified.',
  },
  {
    q: 'Which markets do you cover?',
    a: 'Türkiye (Istanbul, Antalya, Bodrum, Izmir / Urla, Ankara), Dubai, the wider UAE (Abu Dhabi, Sharjah, Ras Al Khaimah, Ajman, Fujairah) and the United Kingdom (London, Manchester, Birmingham, Liverpool, Leeds, Nottingham). Greece is coming soon — no Greek cities or listings are published yet.',
  },
  {
    q: 'Do you provide legal, tax or immigration advice?',
    a: 'No. Nothing on this website constitutes legal, tax, immigration or regulated financial advice. We introduce qualified, regulated local professionals for those questions and coordinate the property side around them.',
  },
  {
    q: 'How do I register interest in Greece?',
    a: 'Use “Register interest” on the Greece card or the advisor form and tell us your timeline and criteria. When Greece coverage is established and cities are cleared for publication, registered interest is contacted first.',
  },
  {
    q: 'I work in property locally. How do partnerships work?',
    a: 'Use “Become a Partner” in the header. Tell us your market and specialty — introductions, coverage areas and working practices are agreed in writing before any client introductions are made.',
  },
];

/** FAQ accordion — answers stay inside the advisory guardrails. */
export default function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 border-y border-[var(--line-soft)] bg-paper-2 py-24 md:py-32" aria-labelledby="faq-title">
      <div className="ax-container grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p data-reveal className="ax-eyebrow text-brand-blue-deep">Questions</p>
          <h2 id="faq-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            Straight <em className="italic text-brand-teal">answers</em>
          </h2>
          <p data-reveal className="mt-5 max-w-sm leading-relaxed text-ink-2">
            Something else on your mind? An advisor will confirm the answer for your specific market rather
            than generalising.
          </p>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))}
            data-reveal
            className="ax-btn ax-btn-primary mt-7 !h-12"
          >
            Speak to an Advisor
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="lg:col-span-8">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} data-reveal className="border-t border-[var(--line)] last:border-b">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center gap-4 py-5 text-start"
                >
                  <span className={cn('font-display text-base italic tabular-nums', isOpen ? 'text-brand-teal' : 'text-ink-2/70')}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={cn('flex-1 font-display text-[22px] font-light leading-snug transition-colors', isOpen ? 'text-brand-blue-deep' : 'text-ink group-hover:text-brand-blue-deep')}>
                    {f.q}
                  </span>
                  <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500', isOpen ? 'rotate-45 border-brand-teal bg-brand-teal text-white' : 'border-[var(--line)] text-ink group-hover:border-brand-teal')}>
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
                <div className={cn('ax-faq-panel', isOpen && 'is-open')} aria-hidden={!isOpen}>
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-6 ps-10 text-[15px] leading-relaxed text-ink-2">{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
