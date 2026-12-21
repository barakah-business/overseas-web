'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { searchEntries, type SearchEntry } from '@/lib/searchIndex';
import { featuredProperties } from '@/data/properties';
import { markets } from '@/data/markets';
import { SearchSkeleton } from './LoadingPrimitives';
import { brandConfig } from '@/config/brand';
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
        <img src={entry.image} alt="" loading="lazy" className="h-12 w-[72px] shrink-0 rounded-[8px] object-cover" />
      ) : (
        <span className="flex h-12 w-[72px] shrink-0 items-center justify-center rounded-[8px] bg-paper-2 font-display text-xl italic text-brand-teal">
          O
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[22px] leading-snug group-hover:text-brand-blue-deep">
          <MarkText text={entry.title} query={query} />
        </span>
        <span className="block truncate text-xs uppercase tracking-[0.12em] text-ink-2">{entry.subtitle}</span>
      </span>
      <span className="ax-search-kind">{entry.kind}</span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-teal transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}

/**
 * Full-screen frosted paper search over the generated index.
 * "/" or Cmd/Ctrl+K opens (handled in Header); Escape closes.
 * Debounced loading skeletons, mark highlighting, featured prompts
 * when empty, and the exact no-results copy.
 */
export default function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setResults([]);
    setLoading(false);
    const lenis = getLenis();
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    if (panelRef.current) {
      void waapi(panelRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])'),
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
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
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  /* Debounced "index lookup" → skeleton loading state */
  useEffect(() => {
    if (!open) return;
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const id = setTimeout(() => {
      setResults(searchEntries(query));
      setLoading(false);
    }, 260);
    return () => clearTimeout(id);
  }, [query, open]);

  if (!open) return null;

  const featured: SearchEntry[] = featuredProperties.slice(0, 4).map((p) => ({
    id: `f-${p.id}`,
    kind: 'Property',
    title: p.name,
    subtitle: `${p.city}, ${p.country} · ${p.status}`,
    href: '#properties',
    image: p.images[0],
  }));

  return (
    <div ref={panelRef} className="ax-search fixed inset-0 z-[110] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Search">
      <button
        onClick={onClose}
        aria-label="Close search"
        className="absolute end-6 top-6 rounded-full border border-[var(--line)] p-3 transition-colors hover:border-brand-teal hover:text-brand-blue-deep md:end-10 md:top-8"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="mx-auto max-w-3xl px-6 pb-20 pt-28 md:pt-36">
        <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-eyebrow text-brand-blue-deep">
          <Search className="h-4 w-4" /> Search
        </p>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={brandConfig.search.placeholder}
          aria-label="Search properties, locations, projects and insights"
          className="ax-search-input mt-3"
        />
        <div className="mt-4 flex items-center gap-2 text-xs text-ink-2" aria-live="polite">
          {loading ? 'Searching the index…' : query ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Start typing — or press / anywhere'}
          <kbd className="rounded border border-[var(--line)] px-1.5 py-0.5 font-sans text-[10px]">Esc</kbd> to close
        </div>

        {loading ? (
          <div className="mt-6">
            <SearchSkeleton rows={4} />
          </div>
        ) : query ? (
          results.length ? (
            <div className="mt-6">
              {results.map((e, i) => (
                <EntryRow key={e.id} entry={e} query={query} onNavigate={onClose} index={i} />
              ))}
            </div>
          ) : (
            <p className="mt-10 font-display text-2xl italic text-ink-2">{brandConfig.search.noResults}</p>
          )
        ) : (
          <div className="mt-10">
            <p className="text-[11px] font-bold uppercase tracking-eyebrow text-brand-blue-deep">{brandConfig.search.emptyQueryHint}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {markets.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setQuery(m.label)}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm text-ink transition-colors hover:border-brand-teal hover:text-brand-blue-deep"
                >
                  {m.label}
                  {m.status === 'coming-soon' && <span className="ax-coming-badge">Coming soon</span>}
                </button>
              ))}
            </div>
            <p className="mt-9 text-[11px] font-bold uppercase tracking-eyebrow text-brand-blue-deep">Featured properties</p>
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
