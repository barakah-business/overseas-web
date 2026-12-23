'use client';

/**
 * Custom Payload admin view: /admin/form-submissions
 * Filter bar (date range, destination, purpose, status), table with
 * ticket/name/email/country/purpose/status/assignee/date, detail panel
 * (full message + consent flags + reCAPTCHA score), mark contacted/closed,
 * counts grouped by market + intent (from the loaded set only), and CSV
 * export via the authenticated `exportSubmissionsCsv` Server Action.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { exportSubmissionsCsv, markSubmissionStatus } from '@/src/server/actions';

type Submission = {
  id: string;
  ticketNumber: string;
  fullName: string;
  email: string;
  phoneCountryCode?: string;
  phone: string;
  countryOfInterest?: string;
  enquiryPurpose?: string;
  formKey: string;
  message: string;
  consentPrivacy?: boolean;
  consentMarketing?: boolean;
  recaptchaScore?: number;
  sourcePage?: string;
  status: string;
  assignedTo?: string | { id: string; email?: string; name?: string } | null;
  createdAt: string;
};

type UserRow = { id: string; email?: string; name?: string };

const label = (v?: string) => v || '—';
const assigneeLabel = (a: Submission['assignedTo']) =>
  !a ? 'Unassigned' : typeof a === 'string' ? a : a.email || a.name || a.id;

async function fetchJson(url: string, init?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...init });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export default function FormSubmissionsView() {
  const [rows, setRows] = useState<Submission[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Submission | null>(null);

  const [status, setStatus] = useState('');
  const [destination, setDestination] = useState('');
  const [purpose, setPurpose] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '200', sort: '-createdAt', depth: '1' });
      if (status) params.set('where[status][equals]', status);
      if (destination) params.set('where[countryOfInterest][equals]', destination);
      if (purpose) params.set('where[enquiryPurpose][equals]', purpose);
      if (dateFrom) params.set('where[createdAt][greater_than_equal]', dateFrom);
      if (dateTo) params.set('where[createdAt][less_than_equal]', dateTo);
      const [subs, us] = await Promise.all([
        fetchJson(`/api/form-submissions?${params.toString()}`),
        fetchJson('/api/users?limit=100').catch(() => ({ docs: [] })),
      ]);
      setRows((subs.docs ?? []) as Submission[]);
      setUsers((us.docs ?? []) as UserRow[]);
    } catch {
      setError('Could not load submissions. Check you are signed in as an admin or editor.');
    } finally {
      setLoading(false);
    }
  }, [status, destination, purpose, dateFrom, dateTo]);

  useEffect(() => {
    void load();
  }, [load]);

  const countsByCountry = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(label(r.countryOfInterest), (m.get(label(r.countryOfInterest)) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const countsByPurpose = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(label(r.enquiryPurpose), (m.get(label(r.enquiryPurpose)) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const applyStatus = async (s: 'contacted' | 'closed') => {
    if (!selected) return;
    const res = await markSubmissionStatus(selected.id, s);
    if (res.ok) {
      setSelected({ ...selected, status: s });
      setRows((prev) => prev.map((r) => (r.id === selected.id ? { ...r, status: s } : r)));
    } else {
      setError(res.error);
    }
  };

  const assign = async (userId: string) => {
    if (!selected) return;
    try {
      const updated = await fetchJson(`/api/form-submissions/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedTo: userId || null }),
      });
      const doc = (updated.doc ?? updated) as Submission;
      setSelected(doc);
      setRows((prev) => prev.map((r) => (r.id === selected.id ? doc : r)));
    } catch {
      setError('Assignment failed.');
    }
  };

  const exportCsv = async () => {
    const res = await exportSubmissionsCsv({
      status: status || undefined,
      countryOfInterest: destination || undefined,
      enquiryPurpose: purpose || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const blob = new Blob([res.csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputStyle: React.CSSProperties = { padding: '0.4rem 0.6rem', fontSize: '0.8125rem' };
  const thStyle: React.CSSProperties = { textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--theme-elevation-200)', fontSize: '0.75rem', textTransform: 'uppercase' };
  const tdStyle: React.CSSProperties = { padding: '0.5rem', borderBottom: '1px solid var(--theme-elevation-150)', fontSize: '0.8125rem', verticalAlign: 'top' };

  return (
    <div style={{ padding: '1.5rem', maxWidth: 1280 }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Form Submissions</h1>
      <p style={{ fontSize: '0.875rem', opacity: 0.75, marginBottom: '1rem' }}>
        Submissions arrive via the website enquiry/contact/careers/partnership forms. Counts below reflect the
        currently loaded/filtered set only.
      </p>

      <form
        onSubmit={(e) => { e.preventDefault(); void load(); }}
        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', alignItems: 'end' }}
      >
        <label style={{ fontSize: '0.75rem' }}>From<input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={{ ...inputStyle, display: 'block' }} /></label>
        <label style={{ fontSize: '0.75rem' }}>To<input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={{ ...inputStyle, display: 'block' }} /></label>
        <label style={{ fontSize: '0.75rem' }}>Destination<input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Country of interest" style={{ ...inputStyle, display: 'block' }} /></label>
        <label style={{ fontSize: '0.75rem' }}>Enquiry purpose<input value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Purpose" style={{ ...inputStyle, display: 'block' }} /></label>
        <label style={{ fontSize: '0.75rem' }}>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...inputStyle, display: 'block' }}>
            <option value="">All</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="closed">Closed</option>
          </select>
        </label>
        <button type="submit" style={inputStyle}>Filter</button>
        <button type="button" onClick={() => void exportCsv()} style={inputStyle}>Export CSV</button>
      </form>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginBottom: '1rem', fontSize: '0.8125rem' }}>
        <div>
          <strong>By destination (loaded set)</strong>
          <ul style={{ margin: '0.25rem 0 0', paddingLeft: '1rem' }}>
            {countsByCountry.map(([k, v]) => <li key={k}>{k}: {v}</li>)}
            {!countsByCountry.length && <li>No submissions loaded.</li>}
          </ul>
        </div>
        <div>
          <strong>By intent (loaded set)</strong>
          <ul style={{ margin: '0.25rem 0 0', paddingLeft: '1rem' }}>
            {countsByPurpose.map(([k, v]) => <li key={k}>{k}: {v}</li>)}
            {!countsByPurpose.length && <li>No submissions loaded.</li>}
          </ul>
        </div>
      </div>

      {error && <p role="alert" style={{ color: 'var(--theme-error-600)', marginBottom: '1rem' }}>{error}</p>}
      {loading && <p>Loading…</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: '1.5rem', alignItems: 'start' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thStyle}>Ticket</th><th style={thStyle}>Name</th><th style={thStyle}>Email</th>
                <th style={thStyle}>Country</th><th style={thStyle}>Purpose</th><th style={thStyle}>Status</th>
                <th style={thStyle}>Assigned to</th><th style={thStyle}>Created</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} onClick={() => setSelected(r)} style={{ cursor: 'pointer', background: selected?.id === r.id ? 'var(--theme-elevation-100)' : undefined }}>
                  <td style={tdStyle}>{r.ticketNumber}</td>
                  <td style={tdStyle}>{r.fullName}</td>
                  <td style={tdStyle}>{r.email}</td>
                  <td style={tdStyle}>{label(r.countryOfInterest)}</td>
                  <td style={tdStyle}>{label(r.enquiryPurpose)}</td>
                  <td style={tdStyle}>{r.status}</td>
                  <td style={tdStyle}>{assigneeLabel(r.assignedTo)}</td>
                  <td style={tdStyle}>{new Date(r.createdAt).toLocaleString('en-GB')}</td>
                </tr>
              ))}
              {!loading && !rows.length && (
                <tr><td style={tdStyle} colSpan={8}>No submissions match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <aside style={{ border: '1px solid var(--theme-elevation-200)', borderRadius: 8, padding: '1rem' }} aria-label="Submission detail">
          {selected ? (
            <>
              <h2 style={{ fontSize: '1rem', marginTop: 0 }}>{selected.ticketNumber}</h2>
              <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.8125rem' }}>{selected.message}</p>
              <dl style={{ fontSize: '0.8125rem' }}>
                <dt><strong>Form</strong></dt><dd>{selected.formKey}</dd>
                <dt><strong>Phone</strong></dt><dd>{selected.phoneCountryCode ? `${selected.phoneCountryCode} ` : ''}{selected.phone}</dd>
                <dt><strong>Privacy consent</strong></dt><dd>{selected.consentPrivacy ? 'Yes' : 'No'}</dd>
                <dt><strong>Marketing consent</strong></dt><dd>{selected.consentMarketing ? 'Yes' : 'No'}</dd>
                <dt><strong>reCAPTCHA score</strong></dt><dd>{typeof selected.recaptchaScore === 'number' ? selected.recaptchaScore.toFixed(2) : 'Not recorded'}</dd>
                <dt><strong>Source page</strong></dt><dd>{label(selected.sourcePage)}</dd>
              </dl>
              <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.75rem' }}>
                Assign to
                <select
                  value={typeof selected.assignedTo === 'object' && selected.assignedTo ? selected.assignedTo.id : (selected.assignedTo ?? '')}
                  onChange={(e) => void assign(e.target.value)}
                  style={{ ...inputStyle, display: 'block', width: '100%' }}
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{u.name || u.email || u.id}</option>)}
                </select>
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" onClick={() => void applyStatus('contacted')} style={inputStyle}>Mark as contacted</button>
                <button type="button" onClick={() => void applyStatus('closed')} style={inputStyle}>Mark as closed</button>
              </div>
            </>
          ) : (
            <p style={{ fontSize: '0.8125rem' }}>Select a submission to see its full message, consent flags and reCAPTCHA score.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
