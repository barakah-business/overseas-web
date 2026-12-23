'use client';

/**
 * Custom Payload admin view: /admin/property-manager
 * Properties organised Country -> City -> Property:
 *  - filter by country (market) and by city, plus Active / Inactive /
 *    Removed / All tabs (removed = soft-deleted, restorable)
 *  - Deactivate / Reactivate, Remove (two-step confirmation, soft delete)
 *    and Restore actions via authenticated Server Actions
 *  - Add/Edit continue on the standard Payload edit pages
 * Deactivating a property or its city hides it from the public site only;
 * stored status/drafts are untouched.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { restoreProperty, setPropertyActive, softDeleteProperty } from '@/src/server/admin-actions';

type Rel = string | { id: string; label?: string; name?: string; slug?: string; isActive?: boolean } | null;
type PropertyRow = {
  id: string;
  title: string;
  slug: string;
  market?: Rel;
  cityRel?: Rel;
  city?: string;
  stage?: string;
  propertyType?: string;
  isActive?: boolean;
  deletedAt?: string | null;
  updatedAt?: string;
};
type OptionRow = { id: string; label?: string; name?: string; slug?: string; isActive?: boolean; country?: Rel };

const relId = (r: Rel | undefined): string =>
  !r ? '' : typeof r === 'string' ? r : r.id;
const relLabel = (r: Rel | undefined, fallback: string): string =>
  !r ? fallback : typeof r === 'string' ? r : r.label || r.name || r.slug || r.id;

async function fetchJson(url: string) {
  const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

type Tab = 'active' | 'inactive' | 'removed' | 'all';

export default function PropertyManagerView() {
  const [rows, setRows] = useState<PropertyRow[]>([]);
  const [countries, setCountries] = useState<OptionRow[]>([]);
  const [cities, setCities] = useState<OptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [tab, setTab] = useState<Tab>('active');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '300', sort: 'title', depth: '1' });
      if (country) params.set('where[market][equals]', country);
      if (city) params.set('where[cityRel][equals]', city);
      const [props, mkts, cts] = await Promise.all([
        fetchJson(`/api/properties?${params.toString()}`),
        fetchJson('/api/markets?limit=100&depth=0').catch(() => ({ docs: [] })),
        fetchJson('/api/cities?limit=500&depth=1&sort=order').catch(() => ({ docs: [] })),
      ]);
      setRows((props.docs ?? []) as PropertyRow[]);
      setCountries((mkts.docs ?? []) as OptionRow[]);
      setCities((cts.docs ?? []) as OptionRow[]);
    } catch {
      setError('Could not load properties. Check you are signed in as an admin or editor.');
    } finally {
      setLoading(false);
    }
  }, [country, city]);

  useEffect(() => {
    void load();
  }, [load]);

  const visibleCities = useMemo(
    () => (country ? cities.filter((c) => relId(c.country as Rel) === country) : cities),
    [cities, country],
  );

  const visible = useMemo(() => {
    if (tab === 'removed') return rows.filter((r) => r.deletedAt);
    if (tab === 'inactive') return rows.filter((r) => !r.deletedAt && r.isActive === false);
    if (tab === 'active') return rows.filter((r) => !r.deletedAt && r.isActive !== false);
    return rows;
  }, [rows, tab]);

  const mutate = async (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    const res = await fn();
    if (!res.ok) setError(res.error || 'Update failed.');
    else await load();
  };

  const inputStyle: React.CSSProperties = { padding: '0.4rem 0.6rem', fontSize: '0.8125rem' };
  const thStyle: React.CSSProperties = { textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--theme-elevation-200)', fontSize: '0.75rem', textTransform: 'uppercase' };
  const tdStyle: React.CSSProperties = { padding: '0.5rem', borderBottom: '1px solid var(--theme-elevation-150)', fontSize: '0.8125rem', verticalAlign: 'top' };
  const btnStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer', marginRight: '0.35rem' };

  return (
    <div style={{ padding: '1.5rem', maxWidth: 1280 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Property Manager</h1>
        <Link href="/admin/collections/properties/create" style={{ fontSize: '0.875rem' }}>
          + Add property
        </Link>
      </div>
      <p style={{ fontSize: '0.875rem', opacity: 0.75, marginBottom: '1rem' }}>
        Organised Country → City → Property. Deactivating a property or its city hides it from the public site
        (stored status unchanged). Remove is a soft delete — removed items stay restorable here.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', alignItems: 'end' }}>
        <label style={{ fontSize: '0.75rem' }}>
          Country
          <select value={country} onChange={(e) => { setCountry(e.target.value); setCity(''); }} style={{ ...inputStyle, display: 'block' }}>
            <option value="">All countries</option>
            {countries.map((c) => <option key={c.id} value={c.id}>{c.label || c.name}</option>)}
          </select>
        </label>
        <label style={{ fontSize: '0.75rem' }}>
          City
          <select value={city} onChange={(e) => setCity(e.target.value)} style={{ ...inputStyle, display: 'block' }}>
            <option value="">All cities</option>
            {visibleCities.map((c) => (
              <option key={c.id} value={c.id}>{c.name}{c.isActive === false ? ' (inactive)' : ''}</option>
            ))}
          </select>
        </label>
        <div role="tablist" aria-label="Property status" style={{ display: 'flex', gap: '0.35rem' }}>
          {(['active', 'inactive', 'removed', 'all'] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              style={{ ...btnStyle, fontWeight: tab === t ? 700 : 400 }}
            >
              {t === 'active' ? 'Active' : t === 'inactive' ? 'Inactive' : t === 'removed' ? 'Removed' : 'All'}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => void load()} style={btnStyle}>Refresh</button>
      </div>

      {error && <p role="alert" style={{ color: 'var(--theme-error-600)', marginBottom: '1rem' }}>{error}</p>}
      {loading && <p>Loading…</p>}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle}>Property</th><th style={thStyle}>Country</th><th style={thStyle}>City</th>
              <th style={thStyle}>Stage</th><th style={thStyle}>Status</th><th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => {
              const cityObj = r.cityRel && typeof r.cityRel === 'object' ? r.cityRel : null;
              const cityInactive = cityObj?.isActive === false;
              return (
                <tr key={r.id} style={{ opacity: r.deletedAt ? 0.6 : 1 }}>
                  <td style={tdStyle}>
                    <Link href={`/admin/collections/properties/${r.id}`}>{r.title}</Link>
                    <div style={{ opacity: 0.65, fontSize: '0.75rem' }}>{r.slug}{r.propertyType ? ` · ${r.propertyType}` : ''}</div>
                  </td>
                  <td style={tdStyle}>{relLabel(r.market, '—')}</td>
                  <td style={tdStyle}>{cityObj ? cityObj.name || cityObj.slug : r.city || '—'}{cityInactive ? ' (city inactive)' : ''}</td>
                  <td style={tdStyle}>{r.stage || '—'}</td>
                  <td style={tdStyle}>
                    {r.deletedAt ? 'Removed' : r.isActive === false ? 'Inactive' : 'Active'}
                  </td>
                  <td style={tdStyle}>
                    {r.deletedAt ? (
                      <button type="button" style={btnStyle} onClick={() => void mutate(() => restoreProperty(r.id))}>
                        Restore
                      </button>
                    ) : confirmId === r.id ? (
                      <>
                        <span style={{ marginRight: '0.5rem' }}>Remove “{r.title}”? It will be hidden publicly and can be restored.</span>
                        <button type="button" style={btnStyle} onClick={() => { setConfirmId(null); void mutate(() => softDeleteProperty(r.id)); }}>
                          Confirm remove
                        </button>
                        <button type="button" style={btnStyle} onClick={() => setConfirmId(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        {r.isActive === false ? (
                          <button type="button" style={btnStyle} onClick={() => void mutate(() => setPropertyActive(r.id, true))}>
                            Reactivate
                          </button>
                        ) : (
                          <button type="button" style={btnStyle} onClick={() => void mutate(() => setPropertyActive(r.id, false))}>
                            Deactivate
                          </button>
                        )}
                        <button type="button" style={btnStyle} onClick={() => setConfirmId(r.id)}>
                          Remove
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {!loading && !visible.length && (
              <tr><td style={tdStyle} colSpan={6}>No properties in this view.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <p style={{ fontSize: '0.8125rem', opacity: 0.75, marginTop: '1rem' }}>
        Cities themselves are managed under <Link href="/admin/collections/cities">Cities</Link> (add/edit/deactivate per country).
        Countries are managed under <Link href="/admin/collections/markets">Countries</Link>.
      </p>
    </div>
  );
}
