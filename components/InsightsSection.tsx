'use client';

import { ArrowUpRight, Clock3 } from 'lucide-react';
import { newsItems } from '@/data/content';

/**
 * News & Insights — renders from the typed contract in data/content.ts.
 * Until articles are supplied and verified, the section shows an honest
 * "in preparation" state with the planned guide topics (no fabricated
 * headlines, dates or market commentary).
 */
const plannedTopics = [
  {
    title: 'Buying in Türkiye — the process, step by step',
    market: 'Türkiye',
    note: 'Title deed stages, buying steps for non-residents and the professionals involved.',
  },
  {
    title: 'Dubai areas compared',
    market: 'Dubai · UAE',
    note: 'Established communities vs new districts — who each area suits, and what to confirm.',
  },
  {
    title: 'UK leasehold essentials for overseas buyers',
    market: 'United Kingdom',
    note: 'Ground rent, service charges and lease length — the questions to ask before reserving.',
  },
];

export default function InsightsSection() {
  const published = newsItems.filter((n) => n.sourceStatus === 'published');

  return (
    <section id="news" className="scroll-mt-24 bg-paper py-24 md:py-32" aria-labelledby="insights-title">
      <div className="ax-container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p data-reveal className="ax-eyebrow text-brand-blue-deep">News &amp; Insights</p>
            <h2 id="insights-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
              Guides we are <em className="italic text-brand-teal">preparing</em>
            </h2>
          </div>
          <p data-reveal className="max-w-sm text-sm leading-relaxed text-ink-2">
            We publish guidance only when it has been checked against current local requirements. These
            explainers are in preparation — no dates are promised.
          </p>
        </div>

        {published.length > 0 ? (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {published.map((n) => (
              <article key={n.id} data-reveal className="rounded-[14px] border border-[var(--line-soft)] bg-paper-2 p-6">
                <h3 className="font-display text-[22px] font-light leading-snug text-ink">{n.title}</h3>
                {n.excerpt && <p className="mt-2 text-sm leading-relaxed text-ink-2">{n.excerpt}</p>}
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {plannedTopics.map((t) => (
              <article
                key={t.title}
                data-reveal
                className="flex flex-col rounded-[14px] border border-dashed border-[var(--line)] bg-paper-2/60 p-6"
              >
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-teal/50 bg-paper px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-blue-deep">
                  <Clock3 className="h-3 w-3 text-brand-teal" aria-hidden="true" />
                  In preparation
                </span>
                <h3 className="mt-4 font-display text-[23px] font-light leading-snug text-ink">{t.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{t.note}</p>
                <p className="mt-auto pt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-teal">{t.market}</p>
              </article>
            ))}
          </div>
        )}

        <div data-reveal className="mt-10 flex flex-wrap items-center gap-4 rounded-[14px] border border-[var(--line-soft)] bg-paper-2 px-6 py-5">
          <p className="flex-1 text-sm leading-relaxed text-ink-2">
            Have a specific question about a market or a process step? Ask an advisor directly — answers are
            confirmed with local representatives, not guessed.
          </p>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))}
            className="ax-btn ax-btn-primary !h-11"
          >
            Ask an Advisor
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
