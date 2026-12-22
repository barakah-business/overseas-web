'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { searchEntries, type SearchEntry } from '@/lib/searchIndex';
import type { PropertyOpportunity } from '@/lib/siteTypes';
import { siteConfig } from '@/config/site';
import { globalCopy } from '@/src/copy/global';
import { waapi } from '@/lib/motion';
import { getLenis } from '@/lib/utils';

function MarkText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark>{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function EntryRow({
  entry,
  query,
  onNavigate,
  index,
}: {
  entry: SearchEntry;
  query: string;
  onNavigate: () => void;
  index: number;
}) {
  return (
    <a
      href={entry.href}
      onClick={onNavigate}
      className="group flex items-center gap-4 border-b border-[var(--line-soft)] py-4"
      style={{ animation: `ax-rise .5s cubic-bezier(.22,1,.36,1) ${index * 0.05}s both` }}
    >
      {entry.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={entry.image} alt="" loading="lazy" className="h-12 w-[72px] shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="flex h-12 w-[72px] shrink-0 items-center justify-center rounded-lg bg-[var(--card)] font-display text-xl italic text-brand-teal">
          O
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[22px] leading-snug text-ink group-hover:text-brand-blue-deep">
          <MarkText text={entry.title} query={query} />
        </span>
        <span className="block text-xs uppercase tracking-[0.12em] text-ink-2">{entry.subtitle}</span>
      </span>
      <span className="ax-search-kind">{entry.kind}</span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-blue-deep transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}

/**
 * Full-screen frosted paper search over the generated index
 * (properties + insights + markets + pages). "/" or Cmd/Ctrl+K opens, Esc closes.
 */
export default function SearchOverlay({
  open,
  onClose,
  entries,
  properties,
}: {
  open: boolean;
  onClose: () => void;
  entries: SearchEntry[];
  properties: PropertyOpportunity[];
}) {
  const [query, setQuery] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const lenis = getLenis();
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    if (panelRef.current) {
      void waapi(panelRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = '';
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => searchEntries(entries, query), [entries, query]);
  const featured = useMemo<SearchEntry[]>(
    () =>
      properties
        .filter((p) => p.featured)
        .slice(0, 4)
        .map((p) => ({
          id: `f-${p.id}`,
          kind: 'Property' as const,
          title: p.title,
          subtitle: `${p.city}, ${p.country} · ${p.stage}`,
          href: '/properties',
          image: p.images[0],
        })),
    [properties],
  );

  if (!open) return null;

  return (
    <div ref={panelRef} className="ax-search fixed inset-0 z-[110] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Search">
      <button
        onClick={onClose}
        aria-label="Close search"
        className="absolute end-6 top-6 rounded-full border border-[var(--line)] p-3.5 text-ink transition-colors hover:border-brand-teal hover:text-brand-blue-deep md:end-10 md:top-8"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="mx-auto max-w-3xl px-6 pb-20 pt-28 md:pt-36">
        <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-eyebrow text-brand-blue-deep">
          <Search className="h-4 w-4" /> Search Overseas Property
        </p>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={siteConfig.search.placeholder}
          aria-label="Search properties, locations, projects and insights"
          className="ax-search-input mt-3"
        />
        <div className="mt-4 flex items-center gap-2 text-xs text-ink-2" aria-live="polite">
          {query ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Start typing — or press / anywhere'}
          <kbd className="rounded border border-[var(--line)] px-1.5 py-0.5 font-sans text-[10px]">Esc</kbd> to close
        </div>

        {query ? (
          results.length ? (
            <div className="mt-6">
              {results.map((e, i) => (
                <EntryRow key={e.id} entry={e} query={query} onNavigate={onClose} index={i} />
              ))}
            </div>
          ) : (
            <p className="mt-10 font-display text-2xl italic text-ink-2">
              {siteConfig.search.noResults}
            </p>
          )
        ) : (
          <div className="mt-10">
            <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-brand-blue-deep">{globalCopy.searchPopular}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {globalCopy.searchPopularExamples.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    if (inputRef.current) {
                      inputRef.current.value = term;
                      inputRef.current.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                  }}
                  className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-ink transition-colors hover:border-brand-teal hover:text-brand-blue-deep"
                >
                  {term}
                </button>
              ))}
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-brand-blue-deep mt-8">Featured properties</p>
            <div className="mt-2">
              {featured.map((e, i) => (
                <EntryRow key={e.id} entry={e} query="" onNavigate={onClose} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
