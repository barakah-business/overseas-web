import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ServiceDiscipline } from '@/lib/siteTypes';

/** H08 — Our expertise / service disciplines (PAGE 01 verbatim). */
export default function ExpertiseDisciplines({ disciplines }: { disciplines: ServiceDiscipline[] }) {
  return (
    <section id="expertise" className="bg-paper-2 py-24 md:py-32" aria-labelledby="expertise-title">
      <div className="ax-container">
        <p data-reveal className="ax-eyebrow text-brand-blue-deep">OUR EXPERTISE</p>
        <h2 id="expertise-title" data-reveal="clip" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
          Guidance Across Your <em className="italic text-brand-teal">Overseas Property Journey</em>
        </h2>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {disciplines.map((d, i) => (
            <article key={d.title} data-reveal className="rounded-[16px] border border-[var(--line)] bg-paper p-7">
              <p className="font-display text-[15px] italic tabular-nums text-brand-teal">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-3 font-display text-[24px] font-light leading-tight text-ink">{d.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">{d.description}</p>
            </article>
          ))}
        </div>

        <div className="mt-10">
          <Link href="/expertise" className="ax-btn ax-btn-dark">
            Explore Our Expertise <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
