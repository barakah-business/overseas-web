'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Info, MapPin, Pause, Play } from 'lucide-react';
import { markets } from '@/data/markets';
import { brandConfig } from '@/config/brand';
import { cn, preloaderIsDone, prefersReducedMotion } from '@/lib/utils';

/**
 * Editorial split hero (paper-first). The video is retained but framed
 * in a 16:10 / 4:5 panel — no full-bleed cinematic hero. Poster loads
 * first (priority); the video streams only on good connections, pauses
 * off-screen, retries after the first interaction, and scales 1.04→1
 * once when the preloader completes. Below: the Destination Index.
 */
export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const magnetRef = useRef<HTMLAnchorElement>(null);
  const userPausedRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [canVideo, setCanVideo] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);

  /* Entrance gate: wait for preloader-done. */
  useEffect(() => {
    if (prefersReducedMotion() || preloaderIsDone()) {
      setReady(true);
      return;
    }
    const onDone = () => setReady(true);
    window.addEventListener('preloader-done', onDone, { once: true });
    const safety = setTimeout(() => setReady(true), 7000);
    return () => {
      window.removeEventListener('preloader-done', onDone);
      clearTimeout(safety);
    };
  }, []);

  /* Video only on good connections; poster carries everyone else. */
  useEffect(() => {
    if (!brandConfig.features.heroVideo || prefersReducedMotion()) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData) return;
    if (conn?.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType)) return;
    setCanVideo(true);
  }, []);

  /* Pause off-screen; retry play on first user interaction. */
  useEffect(() => {
    const video = videoRef.current;
    const panel = sectionRef.current;
    if (!video || !panel || !canVideo) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !userPausedRef.current) void video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.05 },
    );
    io.observe(panel);
    const retry = () => {
      if (!userPausedRef.current) void video.play().catch(() => {});
    };
    window.addEventListener('pointerdown', retry, { once: true });
    return () => {
      io.disconnect();
      window.removeEventListener('pointerdown', retry);
    };
  }, [canVideo]);

  /* Destination route line draws itself into view. */
  useEffect(() => {
    const el = indexRef.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.classList.add('ax-in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          el.classList.add('ax-in');
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      setUserPaused(false);
      void video.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      setUserPaused(true);
      video.pause();
    }
  };

  const onMagnetMove = (e: React.MouseEvent) => {
    const el = magnetRef.current;
    if (!el || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const dx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 8;
    const dy = ((e.clientY - (r.top + r.height / 2)) / r.height) * 6;
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  };

  const openInquiry = () => window.dispatchEvent(new CustomEvent('ax:open-inquiry'));
  const words = brandConfig.hero.title.split(' ');

  return (
    <section id="home" ref={sectionRef} className={cn('bg-paper pt-[74px] md:pt-[122px]', ready && 'is-ready')} aria-label={brandConfig.publicName}>
      <div className="ax-container grid items-center gap-12 pb-16 pt-10 lg:grid-cols-12 lg:gap-14 lg:pb-20 lg:pt-14">
        {/* Copy */}
        <div className="lg:col-span-5">
          <p className="ax-hero-fade ax-eyebrow text-brand-blue-deep">
            {brandConfig.hero.eyebrow}
          </p>
          <h1 aria-label={brandConfig.hero.title} className="ax-h1 mt-6 font-display font-light leading-[1.05] tracking-[-0.01em] text-ink">
            <span aria-hidden="true">
              {words.map((w, i) => (
                <span key={i} className="ax-hero-word-mask">
                  <span className="ax-hero-word" style={{ '--i': i } as React.CSSProperties}>
                    {w}
                    {i < words.length - 1 ? ' ' : ''}
                  </span>
                </span>
              ))}
            </span>
          </h1>
          <p className="ax-hero-fade ax-hero-fade-d1 mt-6 max-w-xl text-[17px] leading-relaxed text-ink-2">
            {brandConfig.hero.body}
          </p>
          <div className="ax-hero-fade ax-hero-fade-d2 mt-9 flex flex-wrap items-center gap-3">
            <a
              ref={magnetRef}
              href="#properties"
              onMouseMove={onMagnetMove}
              onMouseLeave={() => {
                if (magnetRef.current) magnetRef.current.style.transform = '';
              }}
              className="ax-btn ax-btn-primary ax-magnetic"
            >
              <ArrowUpRight className="h-4 w-4" />
              Explore Properties
            </a>
            <a href="#destinations" className="ax-btn ax-btn-outline">
              Explore Destinations
            </a>
            <button onClick={openInquiry} className="ax-btn ax-btn-teal">
              Speak to an Advisor
            </button>
          </div>
          <p className="ax-hero-fade ax-hero-fade-d3 mt-6 flex max-w-md items-start gap-2 text-xs leading-relaxed text-ink-2">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-teal" aria-hidden="true" />
            Property details, prices and availability are always confirmed with the relevant seller, developer or local representative before any commitment.
          </p>
        </div>

        {/* Video panel */}
        <div className="relative lg:col-span-7">
          <div className="absolute -end-3 -top-3 hidden h-full w-full rounded-[14px] border border-brand-teal/35 lg:block" aria-hidden="true" />
          <div className="ax-hero-fade ax-hero-fade-d2 relative aspect-[16/10] overflow-hidden rounded-[14px] border border-[var(--line)] bg-card lg:aspect-[4/3] xl:aspect-[16/10]">
            <Image
              src={brandConfig.media.heroPoster}
              alt="Historic waterfront district"
              fill
              priority
              sizes="(min-width:1024px) 58vw, 100vw"
              className="ax-hero-video-el object-cover"
            />
            {canVideo && (
              <video
                ref={videoRef}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster={brandConfig.media.heroPoster}
                aria-hidden="true"
                tabIndex={-1}
                className="ax-hero-video-el absolute inset-0"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              >
                {brandConfig.media.heroVideoWebm ? (
                  <source src={brandConfig.media.heroVideoWebm} type="video/webm" />
                ) : null}
                <source src={brandConfig.media.heroVideoMp4} type="video/mp4" />
              </video>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#064C84]/28 via-transparent to-transparent" aria-hidden="true" />
            <span className="absolute bottom-4 start-4 inline-flex items-center gap-2 rounded-full bg-paper/90 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 text-brand-teal" aria-hidden="true" />
              Türkiye · Dubai · UAE · United Kingdom
            </span>
            {canVideo && (
              <button
                onClick={togglePlay}
                aria-label={playing && !userPaused ? 'Pause hero video' : 'Play hero video'}
                className="absolute bottom-4 end-4 rounded-full bg-paper/92 p-3 text-ink shadow-lg transition-colors hover:text-brand-blue-deep"
              >
                {playing && !userPaused ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
            )}
            <span className="absolute end-4 top-4 rounded-full bg-night/55 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-paper backdrop-blur-sm">
              Film · destinations
            </span>
          </div>
        </div>
      </div>

      {/* Destination index */}
      <div id="destinations" ref={indexRef} className="ax-container pb-20 scroll-mt-32">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p data-reveal className="ax-eyebrow text-brand-blue-deep">Destination Index</p>
          <p data-reveal className="text-sm text-ink-2">Partner coverage by market — select a destination to filter opportunities.</p>
        </div>
        <div className="relative mt-8">
          <div className="absolute inset-x-0 top-[7px] h-px bg-[var(--line)]" aria-hidden="true">
            <div className="ax-route-line h-full bg-[linear-gradient(90deg,#0B6FB8,#0E9B78)]" />
          </div>
          <ol className="relative grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-5">
            {markets.map((m, i) => {
              const comingSoon = m.status === 'coming-soon';
              const inner = (
                <>
                  <span className="flex items-center gap-2.5">
                    <span className={cn('relative z-10 h-[15px] w-[15px] rounded-full border-2', comingSoon ? 'border-dashed border-brand-teal bg-paper' : 'border-brand-teal bg-paper')} aria-hidden="true" />
                    <span className="font-display text-sm italic text-brand-teal">0{i + 1}</span>
                  </span>
                  <span className="mt-3 flex items-center gap-2 font-display text-[24px] font-light leading-tight text-ink">
                    {m.label}
                    {comingSoon && <span className="ax-coming-badge">Coming soon</span>}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-ink-2">
                    {comingSoon ? 'Coverage being established — register interest.' : m.cities.join(' · ')}
                  </span>
                </>
              );
              return (
                <li key={m.id} data-reveal>
                  {comingSoon ? (
                    <div aria-label={`${m.label} — coming soon`}>{inner}</div>
                  ) : (
                    <a
                      href="#properties"
                      onClick={() => window.dispatchEvent(new CustomEvent('ax:filter-market', { detail: m.id }))}
                      className="group block"
                      data-cursor="View"
                    >
                      {inner}
                      <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                        <span className="link-line">View opportunities</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-brand-teal transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
