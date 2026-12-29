"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import Logo from "./Logo";
import type { Market } from "@/lib/siteTypes";
import WhatsAppButton from "./WhatsAppButton";
import { siteConfig } from "@/config/site";
import { globalCopy, footerCopyright } from "@/src/copy/global";
import { legalLinks } from "@/data/legal";
import { scrollToTarget } from "@/lib/utils";

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Our Expertise", href: "/expertise" },
  { label: "Properties", href: "/properties" },
  { label: "Destinations", href: "/destinations" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "News & Insights", href: "/news" },
  { label: "Careers", href: "/careers" },
  { label: "Contact Us", href: "/contact" },
];

function AccentLine() {
  return <span className="inline-block h-px w-4 shrink-0 bg-brand-teal transition-all duration-500 group-hover:w-7" aria-hidden="true" />;
}

/**
 * Footer (layout unchanged). Closing conversation band, brand/tagline,
 * company + markets columns (no counts), advisor CTA in place of the old
 * contact column (no verified contact details supplied — none invented),
 * full disclaimer and legal row. Dark #0B1F2A with a faint teal glow.
 */
export default function Footer({ markets }: { markets: Market[] }) {
  const year = new Date().getFullYear();
  const whatsappHref = siteConfig.brand.whatsappHref;

  const openInquiry = (detail?: { subject?: string; projectName?: string }) => window.dispatchEvent(new CustomEvent("ax:open-inquiry", { detail }));

  return (
    <footer className="relative overflow-hidden bg-night text-paper" aria-label="Footer">
      {/* Teal radial glow (lower opacity) + faint texture */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,155,120,.10),transparent)]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=1800&auto=format&fit=crop"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover opacity-[0.05] grayscale"
        />
      </div>

      <div className="ax-container relative pb-10 pt-24 md:pt-32">
        {/* H12 Closing CTA */}
        <div className="flex flex-col items-start gap-8" id="contact">
          <h2 data-reveal="clip" className="ax-h1 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Your Next Property Decision Can Start with a <em className="italic text-[#7FD1AE]">Conversation.</em>
          </h2>
          <p data-reveal className="max-w-2xl text-base leading-relaxed text-paper/75">
            Share your preferred destination, budget and property requirements. Our team will help you understand the available options and the next
            steps.
          </p>
          <div data-reveal className="flex flex-wrap gap-3">
            <button onClick={() => openInquiry()} className="ax-btn ax-btn-brand">
              <ArrowUpRight className="h-4 w-4" />
              Speak to an Advisor
            </button>
            {whatsappHref ? <WhatsAppButton href={whatsappHref} /> : null}
          </div>
        </div>

        {/* Grid */}
        <div className="mt-20 grid gap-12 border-t border-white/10 pt-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo variant="light" />
            <p className="mt-6 max-w-sm font-display text-[21px] font-light leading-snug text-paper/85">{siteConfig.brand.footerTagline}</p>
            <p id="disclaimer" className="mt-5 max-w-md text-[11px] leading-relaxed text-paper/50">
              {siteConfig.brand.disclaimer}
            </p>
          </div>

          <nav className="lg:col-span-2" aria-label="Company">
            <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-[#7FD1AE]">Company</h3>
            <ul className="mt-5 space-y-3">
              {companyLinks.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className="ax-footer-link ax-hit-area group inline-flex min-h-[28px] items-center gap-2.5 py-1 text-sm text-paper/70"
                  >
                    <AccentLine /> <span className="link-line">{l.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="lg:col-span-3" aria-label="Markets">
            <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-[#7FD1AE]">Markets</h3>
            <ul className="mt-5 space-y-3">
              {markets.map((m) => (
                <li key={m.id}>
                  <a
                    href={`/destinations/${m.slug}`}
                    className="ax-footer-link ax-hit-area group inline-flex min-h-[28px] items-center gap-2.5 py-1 text-sm text-paper/70"
                  >
                    <AccentLine /> <span className="link-line">{m.label}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={siteConfig.crossLinks.indoTurkish.homeUrl}
                  target="_blank"
                  rel="noopener"
                  className="ax-footer-link ax-hit-area group inline-flex min-h-[28px] max-w-full items-center gap-2.5 py-1 text-sm text-paper/70"
                >
                  <AccentLine />{' '}
                  <span className="min-w-0">
                    <span className="link-line">{siteConfig.crossLinks.indoTurkish.label}</span>{' '}
                    <span aria-hidden="true">↗</span>
                  </span>
                </a>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-3 min-w-0">
            <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-[#7FD1AE]">Advisory Desk</h3>
            <p className="mt-5 text-sm leading-relaxed text-paper/65">
              Tell us the destination and what you are considering. We confirm current availability, prices and next steps with the relevant parties —
              no obligation.
            </p>
            <div className="mt-6 flex flex-col items-start gap-3">
              <button
                onClick={() => openInquiry({ subject: "Partnerships" })}
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#7FD1AE]"
              >
                <span className="link-line">Become a Partner</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <p className="pt-2 text-xs leading-relaxed text-paper/50">
                Careers: roles are published on the{" "}
                <a href="/careers" className="font-semibold text-[#7FD1AE] underline underline-offset-2">
                  Careers page
                </a>{" "}
                when open. To register interest meanwhile, use the application form there.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-7">
          <p className="text-xs text-paper/45">{footerCopyright(year)}</p>
          <p className="text-xs text-paper/55">
            Developed &amp; Maintained by{" "}
            <a
              href="https://www.bluemonkey.agency/"
              target="_blank"
              rel="noopener noreferrer"
              className="ax-hit-area inline-flex min-h-[44px] items-center font-bold text-paper transition-colors hover:text-[#7FD1AE]"
            >
              BMA
            </a>
          </p>
          {/* <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-paper/55">
            {globalCopy.footerLegal.map((label) => {
              const legal = legalLinks.find((l) => l.label === label);
              return (
                <a
                  key={label}
                  href={legal?.href ?? '#'}
                  onClick={(e) => {
                    if (!legal?.href) e.preventDefault();
                  }}
                  className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#7FD1AE]"
                >
                  <span className="link-line">{label}</span>
                </a>
              );
            })}
          </nav> */}
          <button
            onClick={() => scrollToTarget(0)}
            className="group inline-flex min-h-[44px] items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-paper/80 transition-colors hover:text-[#7FD1AE]"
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
