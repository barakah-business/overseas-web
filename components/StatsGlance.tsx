'use client';

import { useRef } from 'react';
import type { ServiceDiscipline } from '@/lib/siteTypes';

/**
 * H04 — Company at a glance / statistics (PAGE 01).
 * Doc rule: "Do not publish placeholder figures. If the company has no
 * auditable numbers yet, replace this module with four service principles
 * rather than invented statistics." No auditable numbers exist, so we show
 * the four service principles (no count-up numbers). The [XX]+ placeholder
 * definitions from H04 are documented in data/stats.ts for when verified
 * figures are supplied.
 */
export default function StatsGlance({ principles }: { principles: { title: string; text: string }[] }) {
  const servicePrinciples = principles;
  const rootRef = useRef<HTMLElement>(null);

  return (
    <section id="about" ref={rootRef} className="ax-hero-next relative overflow-hidden bg-paper py-24 md:py-32" aria-labelledby="glance-title">
      <div className="ax-container relative">
        <div className="text-center">
          <p data-reveal className="ax-eyebrow justify-center text-brand-blue-deep">
            OVERSEAS PROPERTY AT A GLANCE
          </p>
          <h2
            id="glance-title"
            data-reveal="clip"
            className="ax-h2 mx-auto mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink"
          >
            A Clearer View of Our <em className="italic text-brand-teal">International Reach</em>
          </h2>
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl grid-cols-1 gap-0 border-t border-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
          {servicePrinciples.map((s, i) => (
            <div
              key={s.title}
              data-reveal
              className={
                'border-[var(--line)] px-5 py-9 text-start lg:py-12 border-b ' +
                (i % 2 === 1 ? 'sm:border-s ' : '') +
                (i >= 2 ? 'lg:border-s ' : (i > 0 ? 'lg:border-s ' : ''))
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

        <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-ink-2">
          Note: company figures are pending verification. No placeholder statistics are published; verified figures will replace this module when available.
        </p>
      </div>
    </section>
  );
}
