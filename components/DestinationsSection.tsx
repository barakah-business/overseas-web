'use client';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { markets, type Market } from '@/data/markets';
import { cn } from '@/lib/utils';

function DestinationCard({ market }: { market: Market }) {
  const comingSoon = market.status === 'coming-soon';
  return (
    <article
      data-reveal
      className={cn(
        'ax-destination-card group overflow-hidden rounded-[14px] border bg-paper',
        comingSoon ? 'border-dashed border-[var(--line)]' : 'border-[var(--line-soft)] shadow-[0_2px_18px_rgba(11,31,42,.05)]',
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-card">
        <Image
          src={market.heroImage}
          alt={market.label}
          fill
          sizes="(max-width:1024px) 100vw, 50vw"
          className={cn('ax-destination-img object-cover', comingSoon && 'opacity-70 grayscale-[35%]')}
        />
        <span className="absolute inset-0 bg-gradient-to-t from-[#064C84]/30 to-transparent" aria-hidden="true" />
        {comingSoon && (
          <span className="ax-coming-badge absolute start-4 top-4 !bg-paper/92">Coming soon</span>
        )}
      </div>
      <div className="p-6">
        <h3 className="font-display text-[28px] font-light leading-tight text-ink">{market.label}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">{market.summary}</p>
        {comingSoon ? (
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink-2/70">Cities to be announced</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`Cities in ${market.label}`}>
            {market.cities.map((c) => (
              <li key={c} className="rounded-full border border-[var(--line)] px-3 py-1 text-[11px] font-semibold text-ink-2">
                {c}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[var(--line-soft)] pt-5">
          {comingSoon ? (
            <button
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent('ax:open-inquiry', { detail: { subject: 'Sales', projectName: 'Greece — register interest' } }),
                )
              }
              className="ax-btn ax-btn-outline !h-11"
            >
              Register interest
              <ArrowUpRight className="h-4 w-4" />
            </button>
          ) : (
            <>
              <a
                href="#properties"
                onClick={() => window.dispatchEvent(new CustomEvent('ax:filter-market', { detail: market.id }))}
                className="ax-btn ax-btn-primary !h-11"
              >
                View opportunities
                <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
              </a>
              <button
                onClick={() =>
                  window.dispatchEvent(new CustomEvent('ax:open-inquiry', { detail: { subject: 'Sales' } }))
                }
                className="ax-btn ax-btn-outline !h-11"
              >
                Speak to an Advisor
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

/** Destinations detail — one dossier card per market; Greece stays coming-soon. */
export default function DestinationsSection() {
  return (
    <section id="destinations-detail" className="scroll-mt-24 bg-paper py-24 md:py-32" aria-labelledby="destinations-title">
      <div className="ax-container">
        <div className="max-w-3xl">
          <p data-reveal className="ax-eyebrow text-brand-blue-deep">Destinations</p>
          <h2 id="destinations-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            Four markets, <em className="italic text-brand-teal">one standard of care</em>
          </h2>
          <p data-reveal className="mt-5 max-w-xl leading-relaxed text-ink-2">
            We publish only the cities cleared with our local coverage. Where a city is not listed, we do not
            yet advise on it — and Greece joins the list only when ready.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {markets.map((m) => (
            <DestinationCard key={m.id} market={m} />
          ))}
        </div>
      </div>
    </section>
  );
}
