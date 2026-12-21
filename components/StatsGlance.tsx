'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { servicePrinciples, disciplines } from '@/data/content';

const GLANCE_ART =
  'https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=2000&auto=format&fit=crop';

/**
 * "At a Glance" slot — the previous count-up module is replaced by the
 * four service-principle statements (no verified statistics exist yet,
 * so no numbers are shown). Same section, grid and dividers.
 * Below: the six H08 disciplines strip.
 */
export default function StatsGlance() {
  const rootRef = useRef<HTMLElement>(null);

  return (
    <section id="about" ref={rootRef} className="ax-hero-next relative overflow-hidden bg-paper py-24 md:py-32" aria-labelledby="glance-title">
      <div className="ax-glance-art pointer-events-none absolute inset-0 opacity-50" aria-hidden="true">
        <Image src={GLANCE_ART} alt="" fill sizes="100vw" className="object-cover opacity-[0.35] grayscale" />
      </div>
      <div className="ax-container relative">
        <div className="text-center">
          <p data-reveal className="ax-eyebrow justify-center text-brand-blue-deep">
            At a Glance
          </p>
          <h2
            id="glance-title"
            data-reveal="clip"
            className="ax-h2 mx-auto mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            How we work, in <em className="italic text-brand-teal">four principles</em>
          </h2>
          <p data-reveal className="mx-auto mt-6 max-w-xl leading-relaxed text-ink-2">
            Overseas Property &amp; Business Consultants is an advisory and facilitation business. Rather than
            headline numbers, here is the standard every enquiry is handled to — across Türkiye, Dubai, the
            wider UAE and the United Kingdom, with Greece coming soon.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl grid-cols-2 border-t border-[var(--line)] lg:grid-cols-4">
          {servicePrinciples.map((s, i) => (
            <div
              key={s.title}
              data-reveal
              className={
                'border-[var(--line)] px-5 py-9 text-start lg:py-12 ' +
                (i > 0 ? 'border-s' : '') +
                (i >= 2 ? ' border-t lg:border-t-0' : '') +
                (i === 2 ? ' border-s-0 lg:border-s' : '')
              }
            >
              <p className="font-display text-[15px] italic tabular-nums text-brand-teal">
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 font-display text-[23px] font-light leading-tight text-ink">{s.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-2">{s.text}</p>
            </div>
          ))}
        </div>

        {/* H08 disciplines strip */}
        <div data-reveal className="mx-auto mt-14 max-w-6xl border-t border-[var(--line)] pt-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-blue-deep">Our Expertise</p>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2.5" aria-label="Areas of expertise">
            {disciplines.map((d, i) => (
              <li key={d} className="flex items-baseline gap-2 text-[15px] text-ink">
                <span className="font-display text-sm italic tabular-nums text-brand-teal">{String(i + 1).padStart(2, '0')}</span>
                {d}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
