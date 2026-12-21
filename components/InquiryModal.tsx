'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import CountryCodePicker, { type CountryCode } from './CountryCodePicker';
import { Spinner } from './LoadingPrimitives';
import { brandConfig } from '@/config/brand';
import { getLenis } from '@/lib/utils';
import { cn } from '@/lib/utils';

const SUBJECTS = ['Sales', 'Leasing', 'Customer Support', 'Collection', 'Brokers', 'Partnerships', 'Careers'];
const LEFT_IMAGE =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1400&auto=format&fit=crop';

type Status = 'idle' | 'sending' | 'sent' | 'error';
type Errors = Partial<Record<'name' | 'email' | 'phone' | 'message', string>>;

interface OpenDetail {
  projectName?: string;
  subject?: string;
}

/**
 * Inquiry modal (Phase 1 loading states: idle → sending → sent/error).
 * Opens on `ax:open-inquiry` (optional {projectName, subject} detail).
 * Focus-trapped, Esc closes, scroll locked. One optional, never-required
 * marketing-consent checkbox. Honeypot + reCAPTCHA v3 placeholder token;
 * POSTs to /api/forms/inquiry. Success draws a check, shows the ticket
 * number and auto-closes after 6s. No contact details are displayed —
 * none have been supplied.
 */
export default function InquiryModal() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});
  const [ticket, setTicket] = useState('');
  const [consent, setConsent] = useState(false);
  const [country, setCountry] = useState<CountryCode>({ iso: 'GB', name: 'United Kingdom', dial: '+44' });
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [projectName, setProjectName] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<OpenDetail>).detail;
      if (detail?.projectName) setProjectName(detail.projectName);
      if (detail?.subject && SUBJECTS.includes(detail.subject)) setSubject(detail.subject);
      setStatus('idle');
      setErrors({});
      setOpen(true);
    };
    window.addEventListener('ax:open-inquiry', onOpen);
    return () => window.removeEventListener('ax:open-inquiry', onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => firstFieldRef.current?.focus(), 120);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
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
  }, [open, close]);

  useEffect(() => {
    if (status !== 'sent') return;
    const id = setTimeout(close, 6000);
    return () => clearTimeout(id);
  }, [status, close]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    const next: Errors = {};
    if (!data.name?.trim()) next.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email ?? '')) next.email = 'Please enter a valid email address.';
    if ((data.phone ?? '').replace(/\D/g, '').length < 6) next.phone = 'Please enter a valid phone number.';
    if (!data.message?.trim()) next.message = 'Tell us a little about what you are looking for.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus('sending');
    let recaptchaToken = 'demo-token';
    const key = brandConfig.features.recaptchaKey;
    try {
      const grecaptcha = (window as unknown as { grecaptcha?: { execute: (k: string, o: object) => Promise<string> } }).grecaptcha;
      if (key && !key.startsWith('[') && grecaptcha) {
        recaptchaToken = await grecaptcha.execute(key, { action: 'inquiry' });
      }
    } catch {
      /* placeholder token in demo */
    }

    try {
      const res = await fetch('/api/forms/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: `${country.dial} ${data.phone}`,
          subject,
          message: data.message,
          marketingConsent: consent,
          recaptchaToken,
          website: data.website ?? '',
        }),
      });
      if (!res.ok) throw new Error('Request failed');
      const json = (await res.json().catch(() => ({}))) as { reference?: string };
      setTicket(json.reference ?? 'OPBC-2026');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (!open) return null;

  const fieldErr = (key: keyof Errors) =>
    errors[key] ? (
      <p className="mt-1.5 text-xs font-medium text-[#b3261e]" role="alert">{errors[key]}</p>
    ) : null;
  const labelCls = 'block text-[10px] font-bold uppercase tracking-[0.18em] text-brand-blue-deep';

  return (
    <div className="fixed inset-0 z-[115] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="inquiry-title">
      <button aria-label="Close inquiry dialog" onClick={close} className="absolute inset-0 bg-night/70 backdrop-blur-md" />

      <div
        ref={panelRef}
        className="ax-modal-in relative grid max-h-[94dvh] w-full max-w-[64rem] overflow-hidden rounded-[14px] bg-paper shadow-2xl md:grid-cols-[42%_58%]"
      >
        <aside className="relative hidden flex-col justify-end overflow-hidden bg-night p-8 text-paper md:flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LEFT_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/45 to-transparent" aria-hidden="true" />
          <div className="relative">
            <p className="text-[11px] font-bold uppercase tracking-eyebrow text-[#7fd1ae]">Speak to an Advisor</p>
            <h2 id="inquiry-title" className="mt-3 font-display text-[34px] font-light leading-[1.12]">
              {projectName || 'Begin your inquiry'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-paper/70">
              Tell us the destination and the kind of move you are considering. We will confirm current
              availability, prices and next steps with the relevant parties.
            </p>
            <p className="mt-6 text-[11px] leading-relaxed text-paper/50">{brandConfig.disclaimer}</p>
          </div>
        </aside>

        <div className="relative max-h-[94dvh] overflow-y-auto p-6 sm:p-9">
          <button
            onClick={close}
            aria-label="Close"
            className="absolute end-5 top-5 z-10 rounded-full border border-[var(--line)] p-2.5 text-ink transition-colors hover:border-brand-teal hover:text-brand-blue-deep"
          >
            <X className="h-4 w-4" />
          </button>

          {status === 'sent' ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center px-4 text-center">
              <svg viewBox="0 0 80 80" className="h-24 w-24" aria-hidden="true">
                <circle cx="40" cy="40" r="35" fill="none" stroke="#0E9B78" strokeWidth="2.5" className="ax-success-circle" />
                <path d="M27 41 L37 51 L54 32" fill="none" stroke="#0B6FB8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="ax-success-check" />
              </svg>
              <h3 className="mt-7 font-display text-[32px] font-light text-ink">Thank you — inquiry received.</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-2">
                An advisor will be in touch about your enquiry. Please keep your ticket number for reference.
              </p>
              <p className="mt-5 rounded-full border border-[var(--line)] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue-deep tabular-nums">
                Ticket {ticket}
              </p>
              <button onClick={close} className="ax-btn ax-btn-primary mt-9 !h-12">
                Close
              </button>
            </div>
          ) : (
            <>
              <h3 className="pe-12 font-display text-[28px] font-light leading-tight text-ink">
                {projectName ? `Enquire about ${projectName}` : 'Start a conversation'}
              </h3>
              {status === 'error' && (
                <p className="mt-4 rounded-[10px] border border-[#b3261e]/35 bg-[#b3261e]/[.06] px-4 py-3 text-sm text-[#8f1d16]" role="alert">
                  Something went wrong sending your enquiry. Please try again in a moment.
                </p>
              )}
              <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
                <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                <div>
                  <label htmlFor="inq-name" className={labelCls}>Full name *</label>
                  <input ref={firstFieldRef} id="inq-name" name="name" autoComplete="name" placeholder="Your full name" className={cn('ax-field', errors.name && 'is-invalid')} />
                  {fieldErr('name')}
                </div>
                <div>
                  <label htmlFor="inq-email" className={labelCls}>Email *</label>
                  <input id="inq-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className={cn('ax-field', errors.email && 'is-invalid')} />
                  {fieldErr('email')}
                </div>
                <div>
                  <span className={labelCls} id="inq-phone-label">Phone *</span>
                  <div className="flex items-end gap-3" role="group" aria-labelledby="inq-phone-label">
                    <CountryCodePicker value={country} onChange={setCountry} />
                    <input
                      id="inq-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Phone number"
                      aria-label="Phone number"
                      className={cn('ax-field flex-1', errors.phone && 'is-invalid')}
                    />
                  </div>
                  {fieldErr('phone')}
                </div>
                <div>
                  <label htmlFor="inq-subject" className={labelCls}>Subject</label>
                  <div className="relative">
                    <select id="inq-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="ax-field appearance-none pe-10">
                      {SUBJECTS.map((s) => (<option key={s}>{s}</option>))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute end-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2" />
                  </div>
                </div>
                <div>
                  <label htmlFor="inq-message" className={labelCls}>Message *</label>
                  <textarea
                    id="inq-message"
                    name="message"
                    rows={3}
                    placeholder="Which destination or property are you interested in?"
                    className={cn('ax-field resize-none', errors.message && 'is-invalid')}
                  />
                  {fieldErr('message')}
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={consent}
                    aria-label="Marketing consent (optional)"
                    onClick={() => setConsent((v) => !v)}
                    className={cn('ax-consent-box mt-0.5', consent && 'is-on')}
                  >
                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" aria-hidden="true">
                      <path d="M4 10.5 L8.5 15 L16 5.5" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                    </svg>
                  </button>
                  <p className="text-[13px] leading-relaxed text-ink-2">
                    Send me market notes and new opportunities. Optional — you can withdraw anytime via{' '}
                    <a href="#home" onClick={close} className="font-semibold text-brand-blue-deep underline underline-offset-2">preferences</a>.
                  </p>
                </div>

                <button type="submit" disabled={status === 'sending'} className="ax-btn ax-btn-primary w-full !h-[3.4rem] disabled:opacity-70">
                  {status === 'sending' ? (
                    <>
                      <Spinner /> Sending…
                    </>
                  ) : (
                    <>
                      Send inquiry <ArrowUpRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
