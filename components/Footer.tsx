'use client';

import { ArrowUp, ArrowUpRight } from 'lucide-react';
import Logo from './Logo';
import { markets } from '@/data/markets';
import { brandConfig } from '@/config/brand';
import { scrollToTarget } from '@/lib/utils';

/**
 * Slim Phase-1 footer (night). Exact supplied tagline + disclaimer.
 * No phone/email/address/socials are shown — none have been supplied.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-night text-paper" aria-label="Footer">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-32 start-1/4 h-80 w-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(14,155,120,.16),transparent)]" />
      </div>
      <div className="ax-container relative pb-10 pt-16 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo variant="light" />
            <p className="mt-6 max-w-sm font-display text-[22px] font-light leading-snug text-paper/85">
              {brandConfig.footerTagline}
            </p>
            <p className="mt-4 max-w-md text-[11px] leading-relaxed text-paper/50">
              {brandConfig.disclaimer}
            </p>
          </div>

          <nav className="lg:col-span-3" aria-label="Destinations">
            <h3 className="text-[11px] font-bold uppercase tracking-eyebrow text-[#7fd1ae]">Destinations</h3>
            <ul className="mt-5 space-y-3">
              {markets.map((m) =>
                m.status === 'coming-soon' ? (
                  <li key={m.id} className="flex items-center gap-2.5 text-sm text-paper/55">
                    <span className="inline-block h-px w-4 bg-brand-teal" aria-hidden="true" />
                    {m.label}
                    <span className="ax-coming-badge !border-paper/30 !bg-transparent !text-[#7fd1ae]">Coming soon</span>
                  </li>
                ) : (
                  <li key={m.id}>
                    <a
                      href="#properties"
                      onClick={() => window.dispatchEvent(new CustomEvent('ax:filter-market', { detail: m.id }))}
                      className="ax-footer-link group inline-flex items-center gap-2.5 text-sm text-paper/70"
                    >
                      <span className="inline-block h-px w-4 bg-brand-teal transition-all duration-500 group-hover:w-7" aria-hidden="true" />
                      <span className="link-line">{m.label}</span>
                    </a>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <h3 className="text-[11px] font-bold uppercase tracking-eyebrow text-[#7fd1ae]">Start with an advisor</h3>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/65">
              Tell us the destination and the kind of move you are considering. We will confirm what is
              currently possible, market by market.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))}
                className="ax-btn ax-btn-teal !h-12"
              >
                Speak to an Advisor
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry', { detail: { subject: 'Partnerships' } }))}
                className="ax-btn !h-12 border border-paper/35 text-paper transition-colors hover:border-[#7fd1ae] hover:text-[#7fd1ae]"
              >
                Become a Partner
              </button>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-7">
          <p className="text-xs text-paper/45">© {year} {brandConfig.publicName}. All rights reserved.</p>
          <div className="flex items-center gap-6 text-xs text-paper/55">
            <a href="#home" onClick={(e) => e.preventDefault()} className="transition-colors hover:text-[#7fd1ae]">
              <span className="link-line">Terms &amp; Conditions</span>
            </a>
            <a href="#home" onClick={(e) => e.preventDefault()} className="transition-colors hover:text-[#7fd1ae]">
              <span className="link-line">Privacy Policy</span>
            </a>
          </div>
          <button
            onClick={() => scrollToTarget(0)}
            className="group inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-paper/80 transition-colors hover:text-[#7fd1ae]"
            aria-label="Back to top"
          >
            Back to top
            <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1" />
          </button>
        </div>
      </div>
    </footer>
  );
}
