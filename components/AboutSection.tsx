'use client';

import Image from 'next/image';
import { BadgeCheck, Compass, ShieldCheck } from 'lucide-react';

const points = [
  {
    icon: Compass,
    title: 'Advisory, not a developer',
    text: 'We are an advisory and facilitation business. We do not act as the seller of the properties we discuss — details are confirmed with the relevant seller, developer or authorised local representative.',
  },
  {
    icon: BadgeCheck,
    title: 'Confirmed before commitment',
    text: 'Prices, availability, payment plans and completion dates are presented as subject to confirmation, and re-checked at each next step — never taken at face value.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear advice boundaries',
    text: 'Nothing on this website constitutes legal, tax, immigration or regulated financial advice. We introduce qualified local professionals where specialist advice is needed.',
  },
];

/** About — who we are, in dossier form. No invented stats, offices or people. */
export default function AboutSection() {
  return (
    <section id="about" className="scroll-mt-24 bg-paper py-24 md:py-32" aria-labelledby="about-title">
      <div className="ax-container grid items-start gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p data-reveal className="ax-eyebrow text-brand-blue-deep">About Us</p>
          <h2 id="about-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            An advisory desk for buying <em className="italic text-brand-teal">across borders</em>
          </h2>
          <p data-reveal className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-2">
            Overseas Property &amp; Business Consultants helps international buyers and investors explore
            opportunities in Türkiye, Dubai and the wider UAE, and the United Kingdom. Our work is the
            guidance between the first shortlist and a confirmed, well-documented next step — area research,
            opportunity comparisons, viewings arranged through local representatives, and introductions to
            independent professionals.
          </p>
          <p data-reveal className="mt-4 max-w-xl leading-relaxed text-ink-2">
            Greece coverage is being established. Until then we publish no Greek cities or listings —
            register interest and we will share details when they are ready.
          </p>

          <dl data-reveal className="mt-10 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--line)]">
            <div className="bg-paper p-5">
              <dd className="font-display text-[22px] font-light leading-tight text-ink">Türkiye · Dubai · UAE · UK</dd>
              <dt className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-2">Markets we advise on</dt>
            </div>
            <div className="bg-paper p-5">
              <dd className="font-display text-[22px] font-light leading-tight text-ink">Greece</dd>
              <dt className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-teal">Coming soon</dt>
            </div>
            <div className="bg-paper p-5">
              <dd className="font-display text-[22px] font-light leading-tight text-ink">Subject to confirmation</dd>
              <dt className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-2">Prices · availability · dates</dt>
            </div>
            <div className="bg-paper p-5">
              <dd className="font-display text-[22px] font-light leading-tight text-ink">Partner coverage</dd>
              <dt className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-2">Local representatives by market</dt>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6">
          <div data-reveal="clip" className="relative overflow-hidden rounded-[14px] border border-[var(--line)]">
            <div className="relative aspect-[16/11]">
              <Image
                src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=1800&auto=format&fit=crop"
                alt="Modern architectural facade"
                fill
                sizes="(max-width:1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#064C84]/35 via-transparent to-transparent" aria-hidden="true" />
            </div>
            <span className="absolute bottom-4 start-4 rounded-full bg-paper/92 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
              International Property &amp; Business Advisory
            </span>
          </div>

          <ul className="mt-6 space-y-4">
            {points.map((p) => (
              <li key={p.title} data-reveal className="flex gap-4 rounded-[14px] border border-[var(--line-soft)] bg-paper-2 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-teal/40 bg-paper text-brand-blue-deep">
                  <p.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <strong className="block font-display text-[20px] font-normal leading-tight text-ink">{p.title}</strong>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-2">{p.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
