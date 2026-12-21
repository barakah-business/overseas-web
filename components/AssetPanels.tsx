'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { categories, projectsByCategory } from '@/data/projects';
import { cn } from '@/lib/utils';

/**
 * "One Vision, Diverse Developments" — five expanding panels (flex-grow
 * 4.2 open vs 1 closed). Hover (≥1024px), click, focus and arrow keys
 * open a panel; below 1024px they become a vertical accordion.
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
    <section id="expertise" className="bg-sand-2 pb-24 pt-4 md:pb-32" aria-labelledby="panels-title">
      <div className="ax-container">
        <div className="max-w-3xl">
          <p data-reveal className="ax-eyebrow text-bronze-d">Shaping Destinations</p>
          <h2 id="panels-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            One Vision, <em className="italic text-bronze-d">Diverse Developments</em>
          </h2>
          <p data-reveal className="mt-5 max-w-xl leading-relaxed text-ink-2">
            Five disciplines, one handwriting. Hover, tap or use arrow keys to step into each world.
          </p>
        </div>

        <div className="ax-panels mt-12" role="tablist" aria-label="Development categories">
          {categories.map((cat, i) => {
            const isOpen = i === active;
            const linked = projectsByCategory(cat.slug).slice(0, 4);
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
                  <span className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/12 to-black/25" aria-hidden="true" />
                </span>

                <span className="ax-panel-mobile-title">
                  <span className="me-3 font-display italic text-gold-light">{cat.index}</span>
                  {cat.title}
                </span>

                <span className="ax-panel-closed-label" aria-hidden="true">
                  <em className="me-3 font-display text-gold-light not-italic">{cat.index}</em>
                  {cat.title}
                </span>

                <span className="ax-panel-index absolute start-5 top-5 z-[3] font-display text-lg italic text-gold-light">
                  {cat.index}
                </span>

                <span className="ax-panel-open-content block" aria-hidden={!isOpen}>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-gold-light">
                    {cat.index} · {cat.count} projects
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
                        {p.name}
                        <span className="text-white/55">· {p.location}</span>
                        <ArrowUpRight className="h-3 w-3 text-gold-light" />
                      </span>
                    ))}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
