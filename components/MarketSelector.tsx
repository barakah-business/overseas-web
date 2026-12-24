import Image from 'next/image';
import Link from 'next/link';
import type { Market } from '@/lib/siteTypes';

/**
 * H03 — Destination / market selector.
 * Four live cards + Greece coming soon. Copy verbatim from PAGE 01.
 */
export default function MarketSelector({ markets }: { markets: Market[] }) {
  return (
    <section id="market-selector" className="bg-paper-2 py-24 md:py-32" aria-labelledby="markets-title">
      <div className="ax-container">
        <p data-reveal className="ax-eyebrow text-brand-blue-deep">EXPLORE OUR MARKETS</p>
        <h2 id="markets-title" data-reveal="clip" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
          Four Destinations. One <em className="italic text-brand-teal">International Advisory Partner.</em>
        </h2>
        <p data-reveal className="mt-5 max-w-2xl leading-relaxed text-ink-2">
          Every property market has its own ownership framework, transaction process, costs and investment characteristics. Explore the destinations we cover and compare opportunities based on your objectives.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {markets.map((m) => (
            <article key={m.id} className="group relative flex flex-col overflow-hidden rounded-[16px] border border-[var(--line)] bg-paper transition-shadow duration-500 hover:shadow-[0_18px_44px_rgba(11,31,42,0.16)]">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src={m.heroImage} alt={m.label} fill sizes="(max-width:768px) 100vw, 20vw" className="object-cover transition-transform duration-700 ease-reveal group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F2A]/75 via-black/10 to-transparent" aria-hidden="true" />
                {m.status === 'coming-soon' && (
                  <span className="absolute start-4 top-4 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                    Coming soon
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h3 className="font-display text-[28px] font-light leading-tight">{m.label}</h3>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-sm leading-relaxed text-ink-2">{m.summary}</p>
                <div className="mt-auto pt-6">
                  {m.status === 'coming-soon' ? (
                    <span className="inline-flex text-[11px] font-bold uppercase tracking-[0.16em] text-ink-2">Coming soon</span>
                  ) : (
                    <Link href={`/destinations/${m.slug}`} className="group/link inline-flex min-h-[28px] items-center gap-2 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                      <span className="link-line">{m.ctaLabel}</span>
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
