"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import Logo from "./Logo";
import DestinationsMegaMenu from "./DestinationsMegaMenu";
import MobileDrawer from "./MobileDrawer";
import SearchOverlay from "./SearchOverlay";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { Market, PropertyOpportunity } from "@/lib/siteTypes";
import type { SearchEntry } from "@/lib/searchIndex";

/**
 * Fixed two-layer header:
 * · Utility bar (≥1024px) that collapses after 40px of scroll.
 * · Main bar — paper-frosted from the start, `.is-solid` shadow after 40px.
 * Always visible (no hide-on-scroll) with a 2px blue/teal reading-progress line.
 */
export default function Header({
  markets,
  properties,
  searchIndex,
}: {
  markets: Market[];
  properties: PropertyOpportunity[];
  searchIndex: SearchEntry[];
}) {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ticking = useRef(false);
  const pathname = usePathname();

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
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // "/" or Cmd/Ctrl+K opens search; Escape closes overlays.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openMega = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(true);
  }, []);
  const scheduleCloseMega = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), 160);
  }, []);

  const openInquiry = (detail?: { subject?: string }) => window.dispatchEvent(new CustomEvent("ax:open-inquiry", { detail }));

  return (
    <>
      <header className={cn("ax-header", scrolled && "is-solid")}>
        {/* Utility bar — exact supplied copy; no contact details supplied yet */}
        <div className={cn("ax-utility", scrolled && "is-collapsed")} aria-hidden={scrolled}>
          <div className="ax-container flex h-[2.4rem] items-center">
            <p className="truncate">{siteConfig.brand.utilityBarText}</p>
          </div>
        </div>

        {/* Main bar */}
        <div onMouseLeave={scheduleCloseMega}>
          {/* flex-wrap + min-height (not fixed height): at 200% text zoom the row
              wraps instead of compressing buttons below their label width. */}
          <div className="ax-container flex min-h-[72px] flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2 md:min-h-[84px] min-[1440px]:gap-x-5">
            <Logo className="h-9 shrink-0 sm:h-11" />

            <nav aria-label="Primary" className="hidden items-center gap-3 min-[1240px]:flex min-[1680px]:gap-4">
              {siteConfig.nav.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`));

                return "mega" in link && link.mega ? (
                  <a
                    key={link.label}
                    href={link.href}
                    aria-expanded={megaOpen}
                    aria-haspopup="true"
                    aria-current={isActive ? "page" : undefined}
                    onMouseEnter={openMega}
                    onFocus={openMega}
                    onClick={() => setMegaOpen(false)}
                    className={cn("ax-nav-link flex items-center gap-1.5", (isActive || megaOpen) && "is-active")}
                  >
                    {link.label}
                    <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-300", megaOpen && "rotate-180")} />
                  </a>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onMouseEnter={() => setMegaOpen(false)}
                    className={cn("ax-nav-link", isActive && "is-active")}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search (press /)"
                className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-full border p-3 transition-colors min-[640px]:flex"
                style={{ borderColor: "rgba(150,150,150,.45)" }}
              >
                <Search className="h-4 w-4" />
              </button>
              {/* Sister-site button — outline/secondary beside the primary CTA, in the
                  header from 1024px up (below that, full-width in the menu drawer).
                  In the crowded 1024–1679px band both header buttons use compact
                  padding/tracking so the row stays on one line; full .ax-btn
                  metrics return at 1680px where they fit. */}
              <a
                href={siteConfig.crossLinks.indoTurkish.homeUrl}
                target="_blank"
                rel="noopener"
                className="ax-btn hidden min-w-0 whitespace-nowrap border border-[rgba(150,150,150,0.45)] bg-transparent px-3 text-[11px] tracking-[0.06em] text-brand-blue-deep hover:border-brand-teal hover:text-brand-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-deep focus-visible:ring-offset-2 focus-visible:ring-offset-paper min-[1024px]:inline-flex min-[1680px]:px-4 min-[1680px]:tracking-[0.2em] min-[1680px]:text-[0.72rem]"
              >
                Visit indoturkishconsultants.com
              </a>
              {/* Visible from 768px up (below that it lives in the mobile drawer). No fixed
                  height/width: padding + min-height from .ax-btn, 14px fluid label. */}
              <button
                onClick={() => openInquiry()}
                className="ax-btn ax-btn-brand hidden min-w-0 px-4 text-sm leading-tight min-[768px]:inline-flex min-[1024px]:px-3 min-[1024px]:text-[11px] min-[1024px]:tracking-[0.14em] min-[1680px]:px-5 min-[1680px]:text-sm min-[1680px]:tracking-[0.2em]"
              >
                Speak to an Advisor
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                aria-haspopup="dialog"
                className={cn(
                  "ax-burger min-h-[48px] items-center gap-2.5 rounded-full border px-4 py-2 text-[12px] font-bold uppercase tracking-[0.18em] text-ink transition-colors hover:border-brand-teal hover:text-brand-blue-deep min-[1240px]:hidden",
                  mobileOpen && "is-open",
                )}
                style={{ borderColor: "rgba(150,150,150,.45)" }}
              >
                <span className="flex flex-col gap-[6px]" aria-hidden="true">
                  <span className="ax-burger-line" />
                  <span className="ax-burger-line" />
                  <span className="ax-burger-line" />
                </span>
              </button>
            </div>
          </div>

          {megaOpen && <DestinationsMegaMenu markets={markets} properties={properties} onNavigate={() => setMegaOpen(false)} />}
        </div>

        <div ref={progressRef} className="ax-read-progress" aria-hidden="true" />
      </header>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} markets={markets} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} entries={searchIndex} properties={properties} />
    </>
  );
}
