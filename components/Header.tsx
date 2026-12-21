'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Mail, MapPin, Phone, Search } from 'lucide-react';
import Logo from './Logo';
import MegaMenu from './MegaMenu';
import MobileDrawer from './MobileDrawer';
import SearchOverlay from './SearchOverlay';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

/**
 * Fixed two-layer header:
 * · Utility bar (≥1024px) that collapses after 40px of scroll.
 * · Main bar — transparent over the hero, `.is-solid` frosted after 40px.
 * Always visible (no hide-on-scroll) with a 2px gold reading-progress line.
 */
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ticking = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        ticking.current = false;
        const y = window.scrollY;
        setScrolled((prev) => (y > 40 !== prev ? y > 40 : prev));
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
        }
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // "/" or Cmd/Ctrl+K opens search; Escape closes overlays.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openMega = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(true);
  }, []);
  const scheduleCloseMega = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), 160);
  }, []);

  const openInquiry = () => window.dispatchEvent(new CustomEvent('ax:open-inquiry'));
  const { brand } = siteConfig;

  return (
    <>
      <header
        className={cn(
          'ax-header',
          scrolled && 'is-solid',
          megaOpen && !scrolled && 'bg-[#121314]/85 backdrop-blur-md',
        )}
      >
        {/* Utility bar */}
        <div className={cn('ax-utility', scrolled && 'is-collapsed')} aria-hidden={scrolled}>
          <div className="ax-container flex h-[2.4rem] items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <span className="inline-flex items-center gap-2 text-current/80">
                <MapPin className="h-3.5 w-3.5 text-gold-light" /> {brand.address}
              </span>
              <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-gold-light">
                <Mail className="h-3.5 w-3.5 text-gold-light" /> {brand.email}
              </a>
            </div>
            <div className="flex items-center gap-6">
              <a href="#contact" className="group inline-flex items-center gap-1 transition-colors hover:text-gold-light">
                Broker Portal
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a href="#invest" className="transition-colors hover:text-gold-light">Partner With Us</a>
              <a href={brand.phoneHref} className="inline-flex items-center gap-2 font-bold transition-colors hover:text-gold-light">
                <Phone className="h-3.5 w-3.5 text-gold-light" /> {brand.phoneDisplay}
              </a>
            </div>
          </div>
        </div>

        {/* Main bar */}
        <div onMouseLeave={scheduleCloseMega}>
          <div className="ax-container flex h-[72px] items-center justify-between gap-5 md:h-[84px]">
            <Logo />

            <nav aria-label="Primary" className="hidden items-center gap-8 min-[1200px]:flex">
              {siteConfig.nav.map((link) =>
                'mega' in link && link.mega ? (
                  <button
                    key={link.label}
                    aria-expanded={megaOpen}
                    aria-haspopup="true"
                    onMouseEnter={openMega}
                    onFocus={openMega}
                    onClick={() => (megaOpen ? setMegaOpen(false) : openMega())}
                    className={cn('ax-nav-link flex items-center gap-1.5', megaOpen && 'text-gold-light')}
                  >
                    {link.label}
                    <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-300', megaOpen && 'rotate-180')} />
                  </button>
                ) : (
                  <a key={link.label} href={link.href} onMouseEnter={() => setMegaOpen(false)} className="ax-nav-link">
                    {link.label}
                  </a>
                ),
              )}
            </nav>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search (press /)"
                className="rounded-full border p-3 transition-colors"
                style={{ borderColor: 'rgba(150,150,150,.45)' }}
              >
                <Search className="h-4 w-4" />
              </button>
              <button
                onClick={openInquiry}
                className={cn(
                  'ax-btn hidden !h-[2.9rem] !px-6 min-[640px]:inline-flex',
                  scrolled ? 'ax-btn-dark' : 'ax-btn-glass',
                )}
              >
                Get in touch
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                className={cn('ax-burger flex-col items-center justify-center gap-[6px] rounded-full border p-3', mobileOpen && 'is-open')}
                style={{ borderColor: 'rgba(150,150,150,.45)' }}
              >
                <span className="ax-burger-line" />
                <span className="ax-burger-line" />
              </button>
            </div>
          </div>

          {megaOpen && <MegaMenu onNavigate={() => setMegaOpen(false)} />}
        </div>

        <div ref={progressRef} className="ax-read-progress" aria-hidden="true" />
      </header>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
