'use client';

import Image from 'next/image';
import { BadgeCheck } from 'lucide-react';
import type { PropertyOpportunity } from '@/data/properties';

type PropertyCardProps = {
  property: PropertyOpportunity;
};

/**
 * Shared property card.
 * Shows the image, stage/type, summary, unit mix and area range, the
 * price ("Price on request" unless a verified price exists), and the
 * verification lines: "Last verified" (date when known, pending
 * otherwise) and "Subject to confirmation" for unconfirmed records.
 */
export default function PropertyCard({ property }: PropertyCardProps) {
  const verified = property.lastVerifiedAt
    ? 'Last verified ' + new Date(property.lastVerifiedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Last verified — pending';
  const price =
    property.priceFrom != null && property.currency
      ? `${property.currency} ${property.priceFrom.toLocaleString('en-GB')}`
      : 'Price on request';

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[16px] border border-[var(--line)] bg-paper">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image src={property.images[0]} alt={property.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em]">
          <span className="rounded-full bg-[var(--card)] px-2.5 py-1 text-ink">{property.stage}</span>
          <span className="rounded-full bg-[var(--card)] px-2.5 py-1 text-ink">{property.propertyType}</span>
          <span
            className={
              property.sourceStatus === 'subject-to-confirmation'
                ? 'rounded-full bg-[#B03A2E]/10 px-2.5 py-1 text-[#B03A2E]'
                : 'rounded-full bg-[#0E9B78]/10 px-2.5 py-1 text-[#0E9B78]'
            }
          >
            {property.sourceStatus === 'subject-to-confirmation' ? 'Subject to confirmation' : 'Verified'}
          </span>
        </div>
        <h3 className="font-display text-xl font-light leading-snug text-ink">{property.title}</h3>
        <p className="text-sm text-ink-2">
          {property.city}
          {property.district ? ` · ${property.district}` : ''} · {property.country}
        </p>
        <p className="text-sm leading-relaxed text-ink-2">{property.summary}</p>
        <p className="text-xs text-ink-2">
          {property.unitMix} · {property.areaRange}
        </p>
        <p className="text-base font-semibold text-ink">{price}</p>
        <p className="flex items-center gap-1.5 text-xs text-ink-2">
          <BadgeCheck className="h-3.5 w-3.5 text-brand-green" aria-hidden="true" />
          {verified}
        </p>
        <p className="text-xs text-ink-2">Subject to confirmation</p>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry', { detail: { projectName: property.title } }))}
          className="ax-btn ax-btn-brand mt-auto !h-11 w-full"
        >
          View Details
        </button>
      </div>
    </article>
  );
}
