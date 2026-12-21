'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Phone, X } from 'lucide-react';
import Logo from './Logo';
import { markets } from '@/data/markets';
import { siteConfig } from '@/config/site';
import { waapi } from '@/lib/motion';
import { cn, getLenis } from '@/lib/utils';

/** Full-height mobile drawer: staggered serif links, Markets accordion, bottom CTAs. */
export default function MobileDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [marketsOpen, setMarketsOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (panelRef.current) {
      void waapi(
        panelRef.current,
        [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }],
        { duration: 550 },
      );
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const openInquiry = () => {
    onClose();
    window.dispatchEvent(new CustomEvent('ax:open-inquiry'));
  };

  return (
    <div ref={panelRef} className="ax-mobile-drawer is-open fixed inset-0 z-[105] flex flex-col lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="flex h-[72px] items-center justify-between px-5">
        <Logo />
        <button
          onClick={onClose}
          aria-label="Close menu"
          className="rounded-full border border-white/25 p-3 text-[#f5f2ec] transition-colors hover:border-gold-light hover:text-gold-light"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 pb-6">
        <ul className="divide-y divide-white/10">
          {siteConfig.nav.map((link, i) => (
            <li key={link.label} className="ax-mobile-link" style={{ '--i': i } as React.CSSProperties}>
              {'mega' in link && link.mega ? (
                <>
                  <button
                    onClick={() => setMarketsOpen((v) => !v)}
                    aria-expanded={marketsOpen}
                    className="flex w-full items-center justify-between py-4"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-display text-sm italic text-gold-light">0{i + 1}</span>
                      <span className="font-display text-[clamp(1.45rem,5.2vh,2rem)] leading-tight text-[#f5f2ec]">{link.label}</span>
                    </span>
                    <ChevronDown className={cn('h-5 w-5 text-gold-light transition-transform duration-300', marketsOpen && 'rotate-180')} />
                  </button>
                  <div
                    className="grid transition-all duration-500 ease-reveal"
                    style={{ gridTemplateRows: marketsOpen ? '1fr' : '0fr', opacity: marketsOpen ? 1 : 0 }}
                  >
                    <ul className="overflow-hidden ps-10 pb-4">
                      {markets.map((m) => (
                        <li key={m.slug} className="py-1.5">
                          <a
                            href="#projects"
                            onClick={() => {
                              onClose();
                              window.dispatchEvent(new CustomEvent('ax:filter-market', { detail: m.slug }));
                            }}
                            className="inline-flex items-baseline gap-2 text-white/80 hover:text-gold-light"
                          >
                            {m.name} <sup className="text-gold-light">{m.projectCount}</sup>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <a href={link.href} onClick={onClose} className="flex items-baseline gap-3 py-4">
                  <span className="font-display text-sm italic text-gold-light">0{i + 1}</span>
                  <span className="font-display text-[clamp(1.45rem,5.2vh,2rem)] leading-tight text-[#f5f2ec]">{link.label}</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-3 border-t border-white/10 px-6 py-5">
        <div className="ax-mobile-link flex flex-wrap gap-2.5" style={{ '--i': 7 } as React.CSSProperties}>
          <button onClick={openInquiry} className="ax-btn ax-btn-gold !h-12 flex-1">
            Get in touch
          </button>
          <a href="#contact" onClick={onClose} className="ax-btn ax-btn-glass !h-12 flex-1">
            Broker portal
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        <a
          href={siteConfig.brand.phoneHref}
          className="ax-mobile-link flex items-center justify-center gap-2 py-1 text-sm text-white/70 hover:text-gold-light"
          style={{ '--i': 8 } as React.CSSProperties}
        >
          <Phone className="h-4 w-4 text-gold-light" /> {siteConfig.brand.phoneDisplay}
        </a>
      </div>
    </div>
  );
}
