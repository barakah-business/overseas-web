'use client';

import { ArrowUpRight, Download } from 'lucide-react';
import type { Resource } from '@/lib/siteTypes';

/** H11 — Investor resources / downloadable guides (PAGE 01 verbatim). */
export default function InvestCTA({ resources }: { resources: Resource[] }) {
  return (
    <section id="invest" className="bg-paper-2 py-24 md:py-32" aria-labelledby="resources-title">
      <div className="ax-container">
        <p data-reveal className="ax-eyebrow text-brand-blue-deep">BUYER &amp; INVESTOR RESOURCES</p>
        <h2 id="resources-title" data-reveal="clip" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
          Prepare for Your Next <em className="italic text-brand-teal">Overseas Property Decision</em>
        </h2>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {resources.map((r) => {
            const isCompanyProfile = r.title === 'Company Profile';
            const available = typeof r.href === 'string' && r.href.length > 0;
            return (
              <article key={r.title} data-reveal className="flex flex-col rounded-[16px] border border-[var(--line)] bg-paper p-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">Resource</p>
                <h3 className="mt-3 font-display text-[26px] font-light leading-tight text-ink">{r.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-2">{r.description}</p>
                <div className="mt-6">
                  {available ? (
                    <a href={r.href ?? '#'} className="ax-btn ax-btn-dark !h-11" download>
                      {isCompanyProfile ? 'View Company Profile' : 'Download Guide'} <Download className="h-4 w-4" />
                    </a>
                  ) : (
                    <div>
                      <button type="button" disabled className="ax-btn ax-btn-dark !h-11 cursor-not-allowed opacity-50">
                        {isCompanyProfile ? 'View Company Profile' : 'Download Guide'} <ArrowUpRight className="h-4 w-4" />
                      </button>
                      <p className="mt-2 text-xs text-ink-2">Available on request</p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
