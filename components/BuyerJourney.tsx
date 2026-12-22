import type { JourneyStep } from '@/lib/siteTypes';

/** H09 — Buyer journey / process (PAGE 01 verbatim). */
export default function BuyerJourney({ steps }: { steps: JourneyStep[] }) {
  const buyerJourney = steps;
  return (
    <section className="bg-paper py-24 md:py-32" aria-labelledby="journey-title">
      <div className="ax-container">
        <p data-reveal className="ax-eyebrow text-brand-blue-deep">A STRUCTURED APPROACH</p>
        <h2 id="journey-title" data-reveal="clip" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
          From First Enquiry to <em className="italic text-brand-teal">Informed Ownership</em>
        </h2>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {buyerJourney.map((s) => (
            <li key={s.number} data-reveal className="relative border-t-2 border-brand-teal/50 pt-5">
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
  );
}
