'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, BadgeCheck } from 'lucide-react';
import type { PropertyOpportunity } from '@/lib/siteTypes';
import EmptyState from './EmptyState';

/**
 * H02 — Featured Property Opportunities (PAGE 01).
 * Renders placeholder records (flagged isPlaceholder). No fabricated prices.
 */
export default function FeaturedOpportunities({ properties }: { properties: PropertyOpportunity[] }) {
  const items = properties.slice(0, 4);
  return (
    <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="featured-title">
      <div className="ax-container">
        <p data-reveal className="ax-eyebrow text-brand-blue-deep">SELECTED FOR YOUR CONSIDERATION</p>
        <h2 id="featured-title" data-reveal="clip" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
          Featured Property <em className="italic text-brand-teal">Opportunities</em>
        </h2>
        <p data-reveal className="mt-5 max-w-2xl leading-relaxed text-ink-2">
          Explore a selection of properties and developments across our international markets. Review location, property type, project status and indicative pricing, then contact our team for current availability and full details.
        </p>

        {items.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No property opportunities are published yet"
              description="Property opportunities are published only when availability and details have been confirmed with the relevant seller, developer or authorised local representative."
              cta={
                <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))} className="ax-btn ax-btn-brand">
                  Speak to an Advisor <ArrowUpRight className="h-4 w-4" />
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {items.map((p) => {
              const verified = p.lastVerifiedAt
                ? `Last verified ${new Date(p.lastVerifiedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`
                : 'Last verified — pending';
              const price = p.priceFrom != null && p.currency ? `${p.currency} ${p.priceFrom.toLocaleString('en-GB')}` : 'Price on request';
              return (
                <article key={p.id} className="group flex flex-col overflow-hidden rounded-[16px] border border-[var(--line)] bg-paper">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={p.images[0]} alt={p.title} fill sizes="(max-width:768px) 100vw, 25vw" className="object-cover transition-transform duration-700 ease-reveal group-hover:scale-[1.04]" />
                    <span className="absolute start-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-ink">
                      {p.stage}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-blue-deep">{p.city} · {p.country}</p>
                    <h3 className="mt-2 font-display text-[22px] font-light leading-tight text-ink">{p.title}</h3>
                    <p className="mt-2 text-sm text-ink-2">{p.propertyType} · {p.unitMix}</p>
                    <p className="mt-3 text-sm font-semibold text-ink">{price}</p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-ink-2">
                      <BadgeCheck className="h-3.5 w-3.5 text-brand-green" aria-hidden="true" />
                      {verified}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-2">Subject to confirmation</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <a href={`/properties/${p.slug}`} className="ax-btn ax-btn-dark !h-10 !px-4 !text-[11px]">View Property</a>
                      <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry', { detail: { projectName: p.title } }))} className="ax-btn ax-btn-ghost !h-10 !px-4 !text-[11px]">Enquire Now</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/properties" className="ax-btn ax-btn-dark">View All Properties <ArrowUpRight className="h-4 w-4" /></Link>
          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))} className="ax-btn ax-btn-brand">Enquire Now <ArrowUpRight className="h-4 w-4" /></button>
        </div>
        <p className="mt-4 text-xs text-ink-2" data-placeholder="true">Placeholder records shown for layout — availability, pricing and details are subject to confirmation.</p>
      </div>
    </section>
  );
}
