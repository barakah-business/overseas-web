import Image from 'next/image';
import type { Market } from '@/lib/siteTypes';

type MarketCardProps = {
  market: Market;
};

/**
 * Shared market card — label, live/coming-soon status, cities,
 * summary, hero image and the market panel copy.
 */
export default function MarketCard({ market }: MarketCardProps) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[16px] border border-[var(--line)] bg-paper">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image src={market.heroImage} alt={market.label} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em]">
          <span className="rounded-full bg-[var(--card)] px-2.5 py-1 text-ink">{market.label}</span>
          <span
            className={
              market.status === 'coming-soon'
                ? 'rounded-full bg-[#B03A2E]/10 px-2.5 py-1 text-[#B03A2E]'
                : 'rounded-full bg-[#0E9B78]/10 px-2.5 py-1 text-[#0E9B78]'
            }
          >
            {market.status === 'coming-soon' ? 'Coming soon' : 'Live'}
          </span>
        </div>
        <h3 className="font-display text-xl font-light leading-snug text-ink">{market.label}</h3>
        <p className="text-sm text-ink-2">
          {market.cities.length ? market.cities.join(' · ') : 'Cities confirmed on enquiry'}
        </p>
        <p className="text-sm leading-relaxed text-ink-2">{market.summary}</p>
        <p className="text-xs text-ink-2">{market.panelEyebrow}</p>
        <p className="text-sm leading-relaxed text-ink-2">{market.panelCopy}</p>
        <p className="text-sm font-semibold text-brand-blue-deep">{market.ctaLabel}</p>
      </div>
    </article>
  );
}
