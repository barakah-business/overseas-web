'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

/** [ISO2, name, dial] — flag emoji derived from the ISO code. */
const COUNTRIES: Array<[string, string, string]> = [
  ['QA', 'Qatar', '+974'], ['AE', 'UAE', '+971'], ['SA', 'Saudi Arabia', '+966'], ['OM', 'Oman', '+968'],
  ['KW', 'Kuwait', '+965'], ['BH', 'Bahrain', '+973'], ['IQ', 'Iraq', '+964'], ['PK', 'Pakistan', '+92'],
  ['IN', 'India', '+91'], ['BD', 'Bangladesh', '+880'], ['LY', 'Libya', '+218'], ['EG', 'Egypt', '+20'],
  ['JO', 'Jordan', '+962'], ['LB', 'Lebanon', '+961'], ['MA', 'Morocco', '+212'], ['TN', 'Tunisia', '+216'],
  ['DZ', 'Algeria', '+213'], ['TR', 'Türkiye', '+90'], ['GB', 'United Kingdom', '+44'], ['US', 'United States', '+1'],
  ['CA', 'Canada', '+1'], ['DE', 'Germany', '+49'], ['FR', 'France', '+33'], ['IT', 'Italy', '+39'],
  ['ES', 'Spain', '+34'], ['NL', 'Netherlands', '+31'], ['CH', 'Switzerland', '+41'], ['SE', 'Sweden', '+46'],
  ['AU', 'Australia', '+61'], ['NZ', 'New Zealand', '+64'], ['SG', 'Singapore', '+65'], ['MY', 'Malaysia', '+60'],
  ['ID', 'Indonesia', '+62'], ['TH', 'Thailand', '+66'], ['PH', 'Philippines', '+63'], ['JP', 'Japan', '+81'],
  ['KR', 'South Korea', '+82'], ['CN', 'China', '+86'], ['ZA', 'South Africa', '+27'], ['BR', 'Brazil', '+55'],
];

function flag(iso: string) {
  return iso
    .toUpperCase()
    .split('')
    .map((c) => String.fromCodePoint(0x1f1e6 + (c.charCodeAt(0) - 65)))
    .join('');
}

export interface CountryCode {
  iso: string;
  name: string;
  dial: string;
}

/** Country-code popover: flag + dial code, searchable (~40 countries). */
export default function CountryCodePicker({
  value,
  onChange,
}: {
  value: CountryCode;
  onChange: (c: CountryCode) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COUNTRIES.filter(
      ([iso, name, dial]) => !q || name.toLowerCase().includes(q) || dial.includes(q) || iso.toLowerCase() === q,
    ).map(([iso, name, dial]) => ({ iso, name, dial }));
  }, [query]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code ${value.dial} (${value.name}). Change country code`}
        className="flex h-full min-h-[48px] items-center gap-2 border-b border-[var(--line)] py-3 text-sm font-semibold text-ink transition-colors hover:border-brand-teal"
      >
        <span aria-hidden="true" className="text-base leading-none">{flag(value.iso)}</span>
        <span className="tabular-nums">{value.dial}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 text-ink-2 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute start-0 top-[calc(100%+8px)] z-30 w-64 overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-2xl">
          <div className="flex items-center gap-2 border-b border-[var(--line-soft)] px-3 py-2.5">
            <Search className="h-4 w-4 text-ink-2" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code"
              aria-label="Search countries"
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink-2/60 focus:outline-none"
            />
          </div>
          <ul role="listbox" aria-label="Countries" className="max-h-60 overflow-y-auto py-1">
            {list.map((c) => (
              <li key={c.iso + c.dial}>
                <button
                  type="button"
                  role="option"
                  aria-selected={c.iso === value.iso && c.dial === value.dial}
                  onClick={() => {
                    onChange(c);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 px-3.5 py-2.5 text-start text-sm transition-colors hover:bg-paper-2',
                    c.iso === value.iso && c.dial === value.dial ? 'text-ink' : 'text-ink-2',
                  )}
                >
                  <span aria-hidden="true">{flag(c.iso)}</span>
                  <span className="flex-1">{c.name}</span>
                  <span className="tabular-nums text-ink-2">{c.dial}</span>
                  {c.iso === value.iso && c.dial === value.dial && <Check className="h-4 w-4 text-brand-blue-deep" />}
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="px-4 py-3 text-sm text-ink-2">No country matches “{query}”.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
