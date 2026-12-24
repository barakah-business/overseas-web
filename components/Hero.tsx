"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import LaunchRail from "./LaunchRail";
import Link from "next/link";
import type { Market, PropertyOpportunity } from "@/lib/siteTypes";
import { siteConfig } from "@/config/site";
import { cn, preloaderIsDone, prefersReducedMotion } from "@/lib/utils";

/**
 * Full-viewport sticky hero. A 4-clip video playlist (config media.heroVideos)
 * crossfades every dwell.heroVideoSegmentMs or on clip end; pauses off-screen
 * and retries on first interaction. Poster fallback until first frame. On scroll the media
 * scales 1 → 1.12 while the copy rises 22% and fades over the first
 * 75% of hero height; the next block slides over it (see page.tsx).
 * Entrances wait for `preloader-done`.
 */
export default function Hero({ markets, featuredProperties }: { markets: Market[]; featuredProperties: PropertyOpportunity[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const magnetRef = useRef<HTMLAnchorElement>(null);
  const userPausedRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [canVideo, setCanVideo] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [videoIndex, setVideoIndex] = useState(0);
  const [videoFading, setVideoFading] = useState(false);
  const advancingRef = useRef(false);
  /* Consecutive load errors: stop cycling after every clip has failed once
     (poster stays) instead of remount-looping every 650ms. */
  const errorStreakRef = useRef(0);

  /* Callback ref: also set `muted` as a property — the JSX attribute alone is
     not reliably reflected before load in Safari, which can block autoplay. */
  const setVideoRef = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el) el.muted = true;
  }, []);

  const videos = siteConfig.media.heroVideos;
  const segmentSec = siteConfig.dwell.heroVideoSegmentMs / 1000;

  /** Crossfade to the next playlist clip (no-op while already advancing/paused). */
  const advanceVideo = useCallback(() => {
    if (advancingRef.current || userPausedRef.current || videos.length < 2) return;
    advancingRef.current = true;
    setVideoFading(true);
    window.setTimeout(() => {
      setVideoIndex((i) => (i + 1) % videos.length);
    }, 650);
  }, [videos.length]);

  /* Entrance gate */
  useEffect(() => {
    if (prefersReducedMotion() || preloaderIsDone()) {
      setReady(true);
      return;
    }
    setCanVideo((v) => v);
    const onDone = () => setReady(true);
    window.addEventListener("preloader-done", onDone, { once: true });
    const safety = setTimeout(() => setReady(true), 7000);
    return () => {
      window.removeEventListener("preloader-done", onDone);
      clearTimeout(safety);
    };
  }, []);

  /* Video: never for reduced-motion or save-data users. The old
     effectiveType gate (slow-2g/2g/3g) is gone: Chrome reports "3g" on many
     real-world links that stream fine, which silently disabled the hero
     video for those visitors (poster only). saveData is still respected. */
  useEffect(() => {
    if (prefersReducedMotion() || !siteConfig.features.heroLoop) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    setCanVideo(true);
  }, []);

  /* Pause off-screen; retry play on first user interaction. */
  useEffect(() => {
    const video = videoRef.current;
    const section = rootRef.current;
    if (!section || !canVideo || !video) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting;
        if (visible && !userPausedRef.current) void video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.02 },
    );
    io.observe(section);
    const retry = () => {
      if (!userPausedRef.current) void video.play().catch(() => {});
    };
    window.addEventListener("pointerdown", retry, { once: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointerdown", retry);
    };
  }, [canVideo, videoIndex]);

  /* Scroll-linked media scale + copy rise/fade. */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const hero = rootRef.current;
        if (!hero) return;
        const h = hero.offsetHeight || window.innerHeight;
        const p = Math.min(Math.max(window.scrollY / h, 0), 1);
        if (mediaRef.current) {
          mediaRef.current.style.transform = `scale(${1 + p * 0.12})`;
        }
        if (copyRef.current) {
          copyRef.current.style.transform = `translateY(${p * 22}%)`;
          copyRef.current.style.opacity = String(Math.max(0, 1 - p / 0.75));
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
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

  /* Magnetic hover on the primary CTA (desktop fine pointers, ≤8px/6px). */
  const onMagnetMove = (e: React.MouseEvent) => {
    const el = magnetRef.current;
    if (!el || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const dx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 8;
    const dy = ((e.clientY - (r.top + r.height / 2)) / r.height) * 6;
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  };
  const onMagnetLeave = () => {
    if (magnetRef.current) magnetRef.current.style.transform = "";
  };

  const words = siteConfig.brand.heroTitle.split(" ");
  const { brand, media } = siteConfig;

  return (
    <section
      id="home"
      ref={rootRef}
      className={cn("ax-hero-sticky flex flex-col", ready && "is-ready")}
      aria-label={`${brand.fullName} — ${brand.tagline}`}
    >
      {/* Media */}
      <div ref={mediaRef} className="ax-hero-media">
        {/* Plain <img>: the Pexels preview 400s through next/image's optimizer */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media.heroPoster} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        {canVideo && videos[videoIndex] && (
          <video
            key={videoIndex}
            ref={setVideoRef}
            autoPlay
            muted
            playsInline
            preload="auto"
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-reveal",
              videoFading ? "opacity-0" : "opacity-100",
            )}
            poster={media.heroPoster}
            aria-hidden="true"
            tabIndex={-1}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onCanPlay={() => {
              advancingRef.current = false;
              errorStreakRef.current = 0;
              setVideoFading(false);
              if (!userPausedRef.current) void videoRef.current?.play().catch(() => {});
            }}
            onTimeUpdate={() => {
              const v = videoRef.current;
              if (v && v.currentTime >= segmentSec) advanceVideo();
            }}
            onEnded={advanceVideo}
            onError={() => {
              advancingRef.current = false;
              errorStreakRef.current += 1;
              if (errorStreakRef.current < videos.length) advanceVideo();
            }}
          >
            {/* MP4 first: playable everywhere (older Safari has no WebM). */}
            <source src={videos[videoIndex].mp4} type="video/mp4" />
            <source src={videos[videoIndex].webm} type="video/webm" />
          </video>
        )}
      </div>
      {/* Gray overlay for text readability */}
      <div className="pointer-events-none absolute inset-0 bg-neutral-800/35" aria-hidden="true" />

      <div className="ax-hero-shade-top absolute inset-0" aria-hidden="true" />
      <div className="ax-hero-shade-start absolute inset-0" aria-hidden="true" />
      <div className="ax-hero-shade-bottom absolute inset-0" aria-hidden="true" />

      {/* Copy */}
      <div className="ax-container relative z-10 flex flex-1 flex-col justify-end pb-10 pt-44 md:pb-14 [@media(min-width:1024px)_and_(max-height:840px)]:pb-4 [@media(min-width:1024px)_and_(max-height:840px)]:pt-10">
        <div ref={copyRef} className="grid items-center gap-12 lg:grid-cols-12 [@media(min-width:1024px)_and_(max-height:840px)]:gap-8">
          <div className="min-w-0 lg:col-span-7">
            <p className="ax-hero-fade ax-eyebrow text-[#7FD1AE]">{brand.heroEyebrow}</p>
            <h1
              aria-label={brand.heroTitle}
              className="ax-h1 mt-6 font-display font-light leading-[1.04] tracking-[-0.01em] text-[#f5f2ec] [@media(min-width:1024px)_and_(max-height:840px)]:mt-3"
            >
              <span aria-hidden="true">
                {words.map((w, i) => (
                  <span key={i} className="ax-hero-word" style={{ "--i": i } as React.CSSProperties}>
                    {w}
                    {i === words.length - 1 ? "" : " "}
                  </span>
                ))}
              </span>
            </h1>
            <p className="ax-hero-fade ax-hero-fade-d1 mt-6 max-w-xl text-base leading-relaxed text-white/75 md:text-lg [@media(min-width:1024px)_and_(max-height:840px)]:mt-3 [@media(min-width:1024px)_and_(max-height:840px)]:max-w-2xl [@media(min-width:1024px)_and_(max-height:840px)]:text-base">
              {brand.heroBody}
            </p>
            <div className="ax-hero-fade ax-hero-fade-d2 mt-9 flex flex-wrap items-center gap-3 [@media(min-width:1024px)_and_(max-height:840px)]:mt-5 [@media(min-width:1024px)_and_(max-height:840px)]:flex-nowrap">
              <Link
                ref={magnetRef}
                href="/properties"
                onMouseMove={onMagnetMove}
                onMouseLeave={onMagnetLeave}
                className="ax-btn ax-btn-glass ax-magnetic"
              >
                <ArrowUpRight className="h-4 w-4" />
                Explore Properties
              </Link>
              <Link href="/destinations" className="ax-btn ax-btn-dark">
                <ArrowUpRight className="h-4 w-4" />
                Explore Destinations
              </Link>
              <button onClick={() => window.dispatchEvent(new CustomEvent("ax:open-inquiry"))} className="ax-btn ax-btn-brand">
                <ArrowUpRight className="h-4 w-4" />
                Speak to an Advisor
              </button>
            </div>
          </div>

          <div className="ax-hero-fade ax-hero-fade-d3 hidden lg:col-span-5 lg:block lg:self-center">
            <LaunchRail ready={ready} projects={featuredProperties} />
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 border-t border-white/15 bg-night/35 backdrop-blur-md">
        <div className="ax-container flex min-h-[64px] flex-wrap items-center justify-between gap-4 py-3 [@media(min-width:1024px)_and_(max-height:840px)]:min-h-[52px] [@media(min-width:1024px)_and_(max-height:840px)]:py-2">
          <nav aria-label="Featured destinations" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/55">Destinations</span>
            {markets.map((m) => (
              <a
                key={m.id}
                href={`/destinations/${m.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  window.dispatchEvent(new CustomEvent("ax:filter-market", { detail: m.id }));
                  const el = document.getElementById("properties");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="group inline-flex min-h-[44px] items-center text-[13px] font-medium text-white/85 transition-colors hover:text-[#7FD1AE]"
              >
                <span className="link-line">{m.label}</span>
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-5">
            <span
              className="hidden items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/55 sm:inline-flex"
              aria-hidden="true"
            >
              Scroll to explore
              <span className="ax-drip-line !h-9" />
            </span>
            {canVideo && (
              <button
                onClick={togglePlay}
                aria-label={playing && !userPaused ? "Pause hero video" : "Play hero video"}
                className="rounded-full border border-white/30 p-3.5 text-white transition-colors hover:border-brand-green hover:text-brand-green"
              >
                {playing && !userPaused ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>
      </div>
      <span className="link-line sr-only" aria-hidden="true" />
    </section>
  );
}
