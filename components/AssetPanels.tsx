'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { categories, propertiesByCategory } from '@/data/properties';
import { buyerJourney } from '@/data/content';
import { cn } from '@/lib/utils';

/**
 * Six H07 category panels (flex-grow 4.2 open vs 1 closed). Hover
 * (≥1024px), click, focus and arrow keys open a panel; below 1024px they
 * become a vertical accordion. The five-step buyer journey (H09) sits
 * below the panels in the same section.
 */
export default function AssetPanels() {
  const [active, setActive] = useState(0);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const open = (i: number, viaHover = false) => {
    if (viaHover && window.matchMedia('(max-width: 1023px)').matches) return;
    setActive(i);
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % categories.length;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + categories.length) % categories.length;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    btnRefs.current[next]?.focus();
  };

  return (
    <section id="expertise" className="bg-paper-2 pb-24 pt-4 md:pb-32" aria-labelledby="panels-title">
      <div className="ax-container">
        <div className="max-w-3xl">
          <p data-reveal className="ax-eyebrow text-brand-blue-deep">Our Expertise</p>
          <h2 id="panels-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            Expertise, <em className="italic text-brand-teal">category by category</em>
          </h2>
          <p data-reveal className="mt-5 max-w-xl leading-relaxed text-ink-2">
            Six categories of opportunity we advise on. Hover, tap or use arrow keys to explore each one.
          </p>
        </div>

        <div className="ax-panels mt-12" role="tablist" aria-label="Property categories">
          {categories.map((cat, i) => {
            const isOpen = i === active;
            const linked = propertiesByCategory(cat.slug).slice(0, 4);
            return (
              <button
                key={cat.slug}
                ref={(el) => {
                  btnRefs.current[i] = el;
                }}
                role="tab"
                aria-selected={isOpen}
                tabIndex={isOpen ? 0 : -1}
                onClick={() => open(i)}
                onMouseEnter={() => open(i, true)}
                onFocus={() => open(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn('ax-panel', isOpen && 'is-open')}
                data-cursor={isOpen ? undefined : 'Open'}
              >
                <span className="ax-panel-img block">
                  <Image src={cat.image} alt="" fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#0B1F2A]/82 via-black/12 to-black/25" aria-hidden="true" />
                </span>

                <span className="ax-panel-mobile-title">
                  <span className="me-3 font-display italic text-brand-green">{cat.index}</span>
                  {cat.title}
                </span>

                <span className="ax-panel-closed-label" aria-hidden="true">
                  <em className="me-3 font-display text-brand-green not-italic">{cat.index}</em>
                  {cat.title}
                </span>

                <span className="ax-panel-index absolute start-5 top-5 z-[3] font-display text-lg italic text-brand-green">
                  {cat.index}
                </span>

                <span className="ax-panel-open-content block" aria-hidden={!isOpen}>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[#7FD1AE]">
                    {cat.index} · {linked.length > 0 ? `${linked.length} featured opportunit${linked.length === 1 ? 'y' : 'ies'}` : 'Discussed on enquiry'}
                  </span>
                  <span className="mt-2 block font-display text-[clamp(1.9rem,3.4vw,3rem)] font-light leading-[1.05]">
                    {cat.title}
                  </span>
                  <span className="mt-3 block max-w-md text-sm leading-relaxed text-white/78">
                    {cat.description}
                  </span>
                  <span className="mt-5 flex flex-wrap gap-2">
                    {linked.map((p) => (
                      <span
                        key={p.id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/14 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md"
                      >
                        {p.title}
                        <span className="text-white/55">· {p.city}</span>
                        <ArrowUpRight className="h-3 w-3 text-[#7FD1AE]" />
                      </span>
                    ))}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* H09 buyer journey — five steps, same section slot */}
        <div className="mt-20 border-t border-[var(--line)] pt-12">
          <p data-reveal className="ax-eyebrow text-brand-blue-deep">Buyer Journey</p>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {buyerJourney.map((s, i) => (
              <li key={s.title} data-reveal className="relative border-t-2 border-brand-teal/50 pt-5">
                <span className="font-display text-[15px] italic tabular-nums text-brand-teal">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 font-display text-[20px] font-light leading-tight text-ink">{s.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
