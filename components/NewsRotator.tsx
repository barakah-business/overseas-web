'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import type { NewsRecord } from '@/lib/siteTypes';
import { siteConfig } from '@/config/site';
import { pad, prefersReducedMotion, cn } from '@/lib/utils';

/**
 * "Market Knowledge" self-rotating guides (paper).
 * Every dwell (6000ms) the top list item slides out + collapses, the
 * previous lead joins the bottom of the list (02–06 re-index), and the
 * exiting item becomes the new lead. Pauses on hover/focus/off-screen.
 * Desktop hover shows a cursor-following preview thumbnail.
 */
export default function NewsRotator({ news }: { news: NewsRecord[] }) {
  const dwell = siteConfig.dwell.newsMs;
  const [lead, setLead] = useState(0);
  const [queue, setQueue] = useState<number[]>(() => news.map((_, i) => i).slice(1));
  const [exiting, setExiting] = useState<number | null>(null);
  const [justEntered, setJustEntered] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewRaf = useRef<number | null>(null);
  const previewPos = useRef<{ x: number; y: number } | null>(null);

  // Cursor-following preview, positioned `fixed` from clientX/clientY directly.
  // (Previously: coords computed against the <section> rect but applied to an
  // absolutely-positioned element whose offsetParent was the inner grid div —
  // ~346px lower — so the preview rendered far below the cursor.)
  const PREVIEW_W = 240;
  const PREVIEW_H = 150;
  const placePreview = useCallback((clientX: number, clientY: number) => {
    let x = clientX + 18;
    if (x + PREVIEW_W > window.innerWidth - 8) x = clientX - PREVIEW_W - 18;
    let y = clientY - 70;
    y = Math.min(Math.max(y, 8), Math.max(8, window.innerHeight - PREVIEW_H - 8));
    x = Math.min(Math.max(x, 8), Math.max(8, window.innerWidth - PREVIEW_W - 8));
    previewPos.current = { x, y };
    if (previewRaf.current == null) {
      previewRaf.current = requestAnimationFrame(() => {
        previewRaf.current = null;
        const el = previewRef.current;
        const pos = previewPos.current;
        if (el && pos) {
          el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(-3deg)`;
          el.style.opacity = '1';
          el.style.visibility = 'visible';
        }
      });
    }
  }, []);

  const hidePreview = useCallback(() => {
    const el = previewRef.current;
    if (el) {
      el.style.opacity = '0';
      el.style.visibility = 'hidden';
    }
  }, []);

  const previewEnabled = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  useEffect(
    () => () => {
      if (previewRaf.current != null) cancelAnimationFrame(previewRaf.current);
    },
    [],
  );
  const rootRef = useRef<HTMLElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => setVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.15 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const rotate = useCallback(() => {
    if (queue.length === 0) return;
    const nextLead = queue[0];
    setExiting(nextLead);
    const t1 = setTimeout(() => {
      setLead(nextLead);
      setQueue((q) => [...q.slice(1), lead]);
      setJustEntered(lead);
      setExiting(null);
    }, 650);
    timers.current.push(t1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, lead]);

  useEffect(() => {
    if (paused || !visible || prefersReducedMotion()) return;
    const id = setInterval(rotate, dwell);
    return () => clearInterval(id);
  }, [paused, visible, dwell, rotate]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const leadItem = news[lead];
  const reduced = typeof window !== 'undefined' && prefersReducedMotion();

  return (
    <section
      id="news"
      ref={rootRef}
      className="bg-paper py-24 md:py-32"
      aria-labelledby="news-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="ax-container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p data-reveal className="ax-eyebrow text-brand-blue-deep">LATEST FROM OUR MARKETS</p>
            <h2 id="news-title" data-reveal="clip" className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
              Market Knowledge for <em className="italic text-brand-teal">Better Property Decisions</em>
            </h2>
            <p data-reveal className="mt-5 max-w-2xl leading-relaxed text-ink-2">
              Read practical guides, market updates and property ownership explainers covering Türkiye, Dubai, the wider UAE and the United Kingdom.
            </p>
          </div>
          <a href="/news" className="group hidden items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink md:inline-flex">
            <span className="link-line">View All Insights</span>
            <ArrowRight className="h-4 w-4 text-brand-blue-deep transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
          </a>
        </div>

        <div className="relative mt-12 grid gap-10 lg:grid-cols-12">
          {/* Lead stack */}
          <div className="lg:col-span-7">
            <div className="ax-news-timer h-[3px] w-full overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
              {!reduced && (
                <span
                  key={`${lead}-${paused ? 'p' : 'r'}`}
                  style={{ animationDuration: `${dwell}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                />
              )}
            </div>
            <article key={leadItem.slug} className="mt-6" aria-live="polite">
              <div className="group relative aspect-[16/10] overflow-hidden rounded-[18px] bg-card" data-cursor="View">
                <Image
                  src={leadItem.heroImage}
                  alt={leadItem.title}
                  fill
                  sizes="(max-width:1024px) 100vw, 58vw"
                  className="ax-news-lead-img object-cover"
                />
                <span className="absolute start-4 top-4 rounded-full bg-brand-blue px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                  {leadItem.category}
                </span>
              </div>
              <span className="ax-news-text mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue-deep" style={{ '--i': 0 } as React.CSSProperties}>
                {leadItem.category} · Guide in preparation
              </span>
              <h3 className="mt-2 max-w-2xl font-display text-[clamp(1.8rem,3.2vw,2.7rem)] font-light leading-[1.15] text-ink">
                <span className="ax-news-text" style={{ '--i': 1 } as React.CSSProperties}>{leadItem.title}</span>
              </h3>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink-2">
                <span className="ax-news-text" style={{ '--i': 2 } as React.CSSProperties}>{leadItem.excerpt}</span>
              </p>
              <span className="ax-news-text mt-4" style={{ '--i': 3 } as React.CSSProperties}>
                <a href={`/news/${leadItem.slug}`} className="group inline-flex min-h-[28px] items-center gap-2 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-blue-deep">
                  <span className="link-line">Read Article</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
                </a>
              </span>
            </article>
          </div>

          {/* Rotating list 02–06 */}
          <div className="lg:col-span-5">
            <ol className="border-y border-[var(--line)]">
              {queue.map((newsIdx, pos) => {
                const item = news[newsIdx];
                return (
                  <li
                    key={item.slug}
                    className={cn(
                      'ax-news-row border-b border-[var(--line)] last:border-b-0',
                      exiting === newsIdx && 'is-exiting',
                      justEntered === newsIdx && 'is-entering',
                    )}
                    style={{ maxHeight: 120 }}
                  >
                    <button
                      onClick={() => {
                        setLead(newsIdx);
                        setQueue((q) => [...q.filter((x) => x !== newsIdx), lead]);
                        setJustEntered(lead);
                      }}
                      onMouseEnter={(e) => {
                        if (!previewEnabled()) return;
                        setPreviewSrc(item.heroImage);
                        placePreview(e.clientX, e.clientY);
                      }}
                      onMouseMove={(e) => {
                        if (previewEnabled()) placePreview(e.clientX, e.clientY);
                      }}
                      onMouseLeave={hidePreview}
                      onFocus={(e) => {
                        if (!previewEnabled()) return;
                        setPreviewSrc(item.heroImage);
                        const r = e.currentTarget.getBoundingClientRect();
                        placePreview(r.right + 16, r.top + r.height / 2 + 70);
                      }}
                      onBlur={hidePreview}
                      className="group flex w-full items-center gap-4 py-4 text-start"
                    >
                      <span className="font-display text-lg italic tabular-nums text-brand-blue-deep">{pad(pos + 2)}</span>
                      <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-card">
                        <Image src={item.heroImage} alt="" fill sizes="80px" className="object-cover transition-transform duration-700 ease-reveal group-hover:scale-110" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] uppercase tracking-[0.14em] text-ink-2">{item.category}</span>
                        <span className="mt-0.5 line-clamp-2 block font-medium leading-snug text-ink group-hover:text-brand-blue-deep">
                          {item.title}
                        </span>
                      </span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-ink-2 transition-all group-hover:border-brand-teal group-hover:bg-brand-teal group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Cursor-following preview (desktop, fine pointers only; touch
              devices keep the static row thumbnail). Fixed + transform/rAF. */}
          <div
            ref={previewRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-40 hidden w-60 overflow-hidden rounded-xl opacity-0 shadow-2xl will-change-transform lg:block"
            style={{ visibility: 'hidden' }}
          >
            {previewSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewSrc} alt="" className="aspect-[16/10] w-full object-cover" />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
