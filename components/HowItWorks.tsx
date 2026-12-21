'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/utils';

const steps = [
  {
    n: '01',
    title: 'Tell us the brief',
    text: 'Destination, budget range, timeline and what the property needs to do for you — lifestyle, rental, or both.',
  },
  {
    n: '02',
    title: 'Shortlist & confirm',
    text: 'We shortlist opportunities through partner coverage. Prices, availability and payment plans are confirmed with the seller or developer.',
  },
  {
    n: '03',
    title: 'View & verify',
    text: 'Viewings arranged in-market. Documents, service charges and known issues are checked and reported plainly.',
  },
  {
    n: '04',
    title: 'Independent advice',
    text: 'Introductions to qualified local professionals for conveyancing, tax and immigration questions — advice stays regulated and independent.',
  },
  {
    n: '05',
    title: 'Complete & settle in',
    text: 'A documented roadmap to signature and handover, then aftercare introductions once you own.',
  },
];

/** How guidance works — five steps on a drawing route line. */
export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.classList.add('ax-in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          el.classList.add('ax-in');
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="process" className="scroll-mt-24 border-y border-[var(--line-soft)] bg-paper-2 py-24 md:py-32" aria-labelledby="process-title">
      <div className="ax-container">
        <div className="max-w-3xl">
          <p data-reveal className="ax-eyebrow text-brand-blue-deep">How Guidance Works</p>
          <h2 id="process-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            From first conversation <em className="italic text-brand-teal">to confirmed next step</em>
          </h2>
        </div>

        <div ref={ref} className="relative mt-14">
          <div className="absolute inset-x-0 top-[26px] hidden h-px bg-[var(--line)] lg:block" aria-hidden="true">
            <div className="ax-route-line h-full bg-[linear-gradient(90deg,#0B6FB8,#0E9B78)]" />
          </div>
          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {steps.map((s) => (
              <li key={s.n} data-reveal className="relative">
                <span className="relative z-10 flex h-[52px] w-[52px] items-center justify-center rounded-full border border-brand-teal bg-paper font-display text-lg italic tabular-nums text-brand-blue-deep">
                  {s.n}
                </span>
                <h3 className="mt-5 font-display text-[22px] font-light leading-tight text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <p data-reveal className="mt-12 max-w-3xl text-[11px] leading-relaxed text-ink-2">
          At every step, property information, prices, availability, payment plans and completion dates remain
          subject to confirmation by the relevant seller, developer or authorised local representative.
        </p>
      </div>
    </section>
  );
}
