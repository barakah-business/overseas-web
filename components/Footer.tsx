'use client';

import { useState, type FormEvent } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Music2,
  Phone,
  Youtube,
} from 'lucide-react';
import Logo from './Logo';
import { markets } from '@/data/markets';
import { siteConfig } from '@/config/site';
import { scrollToTarget } from '@/lib/utils';

const socialIcons: Record<string, typeof Facebook> = {
  Facebook,
  LinkedIn: Linkedin,
  Instagram,
  TikTok: Music2,
  YouTube: Youtube,
};

const companyLinks = [
  { label: 'About Us', href: '#about' },
  { label: 'Our Expertise', href: '#expertise' },
  { label: 'Projects', href: '#projects' },
  { label: 'News & Insights', href: '#news' },
  { label: 'Partnerships', href: '#invest' },
  { label: 'Careers', href: '#contact' },
];

function GoldLine({ className = '' }: { className?: string }) {
  return <span className={`inline-block h-px w-4 shrink-0 bg-gold transition-all duration-500 group-hover:w-7 ${className}`} aria-hidden="true" />;
}

export default function Footer() {
  const year = new Date().getFullYear();
  const [subscribed, setSubscribed] = useState(false);
  const [newsEmail, setNewsEmail] = useState('');

  const onSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsEmail)) setSubscribed(true);
  };

  return (
    <footer className="relative overflow-hidden bg-[#262728] text-[#f5f2ec]" aria-label="Footer">
      {/* Gold radial glow + faint texture */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(201,167,124,.17),transparent)]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=1800&auto=format&fit=crop"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover opacity-[0.05] grayscale"
        />
      </div>

      <div className="ax-container relative pb-10 pt-24 md:pt-32">
        {/* Conversation header */}
        <div className="flex flex-col items-start gap-8" id="contact">
          <p data-reveal className="ax-eyebrow text-gold-light">Start a Conversation</p>
          <h2 data-reveal="clip" className="ax-h1 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Discover a World of <em className="italic text-gold-light">Possibilities.</em>
          </h2>
          <div data-reveal className="flex flex-wrap gap-3">
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))}
              className="ax-btn ax-btn-gold"
            >
              <ArrowUpRight className="h-4 w-4" />
              Get in touch
            </button>
            <a href={siteConfig.brand.phoneHref} className="ax-btn ax-btn-glass">
              <Phone className="h-4 w-4" />
              {siteConfig.brand.phoneDisplay}
            </a>
          </div>
        </div>

        {/* Grid */}
        <div className="mt-20 grid gap-12 border-t border-white/10 pt-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-6 max-w-sm leading-relaxed text-white/60">
              {siteConfig.brand.tagline} — residential, waterfront, hospitality and mixed-use destinations
              across five markets since 2008.
            </p>
            <div className="mt-7 flex gap-2.5">
              {siteConfig.socials.map((name) => {
                const Icon = socialIcons[name] ?? ArrowUpRight;
                return (
                  <a
                    key={name}
                    href="#home"
                    aria-label={`${siteConfig.brand.name} on ${name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/75 transition-all duration-300 hover:-translate-y-1 hover:border-gold-light hover:text-gold-light"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>

            {/* Newsletter */}
            <div className="mt-9 max-w-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-light">Market notes, monthly</p>
              {subscribed ? (
                <p className="mt-3 inline-flex items-center gap-2 text-sm text-gold-light" role="status">
                  <Check className="h-4 w-4" /> Subscribed — your first briefing lands this month.
                </p>
              ) : (
                <form onSubmit={onSubscribe} className="mt-3 flex overflow-hidden rounded-full border border-white/22 focus-within:border-gold-light">
                  <label htmlFor="footer-newsletter" className="sr-only">Email for newsletter</label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    required
                    value={newsEmail}
                    onChange={(e) => setNewsEmail(e.target.value)}
                    placeholder="Your email"
                    className="w-full bg-transparent px-5 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none"
                  />
                  <button type="submit" className="shrink-0 bg-gold px-5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#221a0e] transition-opacity hover:opacity-85">
                    Join
                  </button>
                </form>
              )}
            </div>
          </div>

          <nav className="lg:col-span-2" aria-label="Company">
            <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-gold-light">Company</h3>
            <ul className="mt-5 space-y-3">
              {companyLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="ax-footer-link group inline-flex items-center gap-2.5 text-sm text-white/68">
                    <GoldLine /> {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="lg:col-span-3" aria-label="Markets">
            <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-gold-light">Markets</h3>
            <ul className="mt-5 space-y-3">
              {markets.map((m) => (
                <li key={m.slug}>
                  <a
                    href="#projects"
                    onClick={() => window.dispatchEvent(new CustomEvent('ax:filter-market', { detail: m.slug }))}
                    className="ax-footer-link group inline-flex items-center gap-2.5 text-sm text-white/68"
                  >
                    <GoldLine />
                    <span>{m.name}<sup className="ms-1 text-gold-light">{m.projectCount}</sup></span>
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <a href="#contact" className="group inline-flex items-center gap-2 text-sm font-semibold text-gold-light">
                  <GoldLine /> Broker Portal
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-gold-light">Contact</h3>
            <ul className="mt-5 space-y-4 text-sm text-white/68">
              <li>
                <a href={siteConfig.brand.phoneHref} className="ax-footer-link group inline-flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-gold-light" /> {siteConfig.brand.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.brand.email}`} className="ax-footer-link group inline-flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-gold-light" /> {siteConfig.brand.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" /> {siteConfig.brand.address}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-7">
          <p className="text-xs text-white/45">© {year} {siteConfig.brand.fullName}. All rights reserved.</p>
          <div className="flex items-center gap-6 text-xs text-white/55">
            <a href="#home" onClick={(e) => e.preventDefault()} className="transition-colors hover:text-gold-light">Terms &amp; Conditions</a>
            <a href="#home" onClick={(e) => e.preventDefault()} className="transition-colors hover:text-gold-light">Privacy Policy</a>
          </div>
          <button
            onClick={() => scrollToTarget(0)}
            className="group inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white/80 transition-colors hover:text-gold-light"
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
