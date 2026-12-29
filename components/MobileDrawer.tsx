'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import Logo from './Logo';
import type { Market } from '@/lib/siteTypes';
import { siteConfig } from '@/config/site';
import { waapi } from '@/lib/motion';
import { cn, getLenis } from '@/lib/utils';

/** Full-height paper mobile drawer: staggered serif links, Destinations accordion, advisor CTAs. */
export default function MobileDrawer({ open, onClose, markets }: { open: boolean; onClose: () => void; markets: Market[] }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [destinationsOpen, setDestinationsOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Move focus into the drawer and restore it to the trigger on close.
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
    const focusTimer = window.setTimeout(() => focusables()[0]?.focus(), 60);
    if (panelRef.current) {
      void waapi(panelRef.current, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 550 });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const list = focusables();
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const openInquiry = (subject?: string) => {
    onClose();
    window.dispatchEvent(new CustomEvent('ax:open-inquiry', { detail: subject ? { subject } : undefined }));
  };

  return (
    <div ref={panelRef} className="ax-mobile-drawer is-open fixed inset-0 z-[105] flex flex-col min-[1240px]:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="flex min-h-[72px] items-center justify-between gap-3 border-b border-[var(--line-soft)] px-5 py-2">
        <Logo />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="ax-burger is-open inline-flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-full border border-[var(--line)] px-4 py-2 text-[12px] font-bold uppercase tracking-[0.18em] text-ink transition-colors hover:border-brand-teal hover:text-brand-blue-deep"
        >
          <span className="flex flex-col gap-[6px]" aria-hidden="true">
            <span className="ax-burger-line" />
            <span className="ax-burger-line" />
            <span className="ax-burger-line" />
          </span>
        </button>
      </div>

      <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 pb-6">
        <ul className="divide-y divide-[var(--line-soft)]">
          {siteConfig.nav.map((link, i) => (
            <li key={link.label} className="ax-mobile-link" style={{ '--i': i } as React.CSSProperties}>
              {'mega' in link && link.mega ? (
                <>
                  <button
                    onClick={() => setDestinationsOpen((v) => !v)}
                    aria-expanded={destinationsOpen}
                    className="flex w-full items-center justify-between py-4"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-display text-sm italic text-brand-teal">0{i + 1}</span>
                      <span className="font-display text-[clamp(1.45rem,5.2vh,2rem)] leading-tight text-ink">{link.label}</span>
                    </span>
                    <ChevronDown className={cn('h-5 w-5 text-brand-teal transition-transform duration-300', destinationsOpen && 'rotate-180')} />
                  </button>
                  <div
                    className="grid transition-all duration-500 ease-reveal"
                    style={{ gridTemplateRows: destinationsOpen ? '1fr' : '0fr', opacity: destinationsOpen ? 1 : 0 }}
                  >
                    <ul className="overflow-hidden pb-4 ps-9">
                      {markets.map((m) => (
                        <li key={m.id} className="py-1.5">
                          <a
                            href={`/destinations/${m.slug}`}
                            onClick={onClose}
                            className="ax-hit-area inline-flex flex-wrap items-center gap-2 text-ink-2 hover:text-brand-blue-deep"
                          >
                            <span className="link-line font-medium text-ink">{m.label}</span>
                            <span className="text-xs">{m.cities.length ? m.cities.join(' · ') : 'Cities confirmed on enquiry'}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <a href={link.href} onClick={onClose} className="flex items-baseline gap-3 py-4">
                  <span className="font-display text-sm italic text-brand-teal">0{i + 1}</span>
                  <span className="font-display text-[clamp(1.45rem,5.2vh,2rem)] leading-tight text-ink">{link.label}</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-3 border-t border-[var(--line-soft)] px-6 py-5">
        {/* Sister-site button — full-width here below 1024px; from 1024px up it
            is in the main header instead, so it is not duplicated in this menu. */}
        <div className="ax-mobile-link min-[1024px]:hidden" style={{ '--i': 8 } as React.CSSProperties}>
          <a
            href={siteConfig.crossLinks.indoTurkish.homeUrl}
            target="_blank"
            rel="noopener"
            className="ax-btn w-full min-w-0 whitespace-nowrap border border-brand-blue-deep/35 bg-transparent px-3 tracking-[0.14em] text-brand-blue-deep hover:border-brand-teal hover:text-brand-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-deep focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            Visit indoturkishconsultants.com
          </a>
        </div>
        <div className="ax-mobile-link flex flex-wrap gap-2.5" style={{ '--i': 9 } as React.CSSProperties}>
          <button onClick={() => openInquiry()} className="ax-btn ax-btn-brand !h-12 flex-1">
            Speak to an Advisor
          </button>
          <button onClick={() => openInquiry('Partnerships')} className="ax-btn ax-btn-outline !h-12 flex-1">
            Become a Partner
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
