'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, ChevronDown, X } from 'lucide-react';
import type { Market } from '@/lib/siteTypes';
import { submitEnquiry, submitPartnershipRequest } from '@/src/server/actions';
import { buildWhatsAppLink } from '@/lib/whatsapp';
import WhatsAppButton from './WhatsAppButton';
import CountryCodePicker, { type CountryCode } from './CountryCodePicker';
import { siteConfig } from '@/config/site';
import { getLenis } from '@/lib/utils';
import { cn } from '@/lib/utils';

const SUBJECTS = ['Sales', 'Leasing', 'Customer Support', 'Collection', 'Brokers', 'Partnerships'];
const LEFT_IMAGE =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1400&auto=format&fit=crop';

type Status = 'idle' | 'sending' | 'sent';
type Errors = Partial<Record<'name' | 'email' | 'phone' | 'message' | 'privacy', string>>;

interface OpenDetail {
  projectName?: string;
  subject?: string;
  /** Market id or label — prefills "Country of interest" when it matches a known market. */
  countryOfInterest?: string;
}

/**
 * Inquiry modal — centered dialog (max 64rem) with blurred overlay,
 * dark image panel left, form right. Opens on the `ax:open-inquiry`
 * event (header/hero/footer CTAs). Focus-trapped, Esc closes, scroll
 * locked. Required privacy consent; optional marketing consent stays
 * separate and unticked. Country of interest is included in the payload.
 * POSTs to /api/forms/inquiry with a reCAPTCHA v3 token; success shows an
 * animated drawn check + ticket number and auto-closes after 6s.
 */
export default function InquiryModal({ markets }: { markets: Market[] }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});
  const [ticket, setTicket] = useState('');
  const [whatsappLink, setWhatsappLink] = useState('');
  const [consent, setConsent] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [country, setCountry] = useState<CountryCode>({ iso: 'GB', name: 'United Kingdom', dial: '+44' });
  const [countryOfInterest, setCountryOfInterest] = useState('Türkiye');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [projectName, setProjectName] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const autoCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const close = useCallback(() => setOpen(false), []);
  const waTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submittedIdentityRef = useRef<{ name?: string; phone?: string; phoneCountryCode?: string }>({});

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<OpenDetail>).detail;
      if (detail?.projectName) setProjectName(detail.projectName);
      if (detail?.subject && SUBJECTS.includes(detail.subject)) setSubject(detail.subject);
      if (detail?.countryOfInterest) {
        const market = markets.find((m) => m.id === detail.countryOfInterest || m.label === detail.countryOfInterest);
        if (market) setCountryOfInterest(market.label);
      }
      setStatus('idle');
      setErrors({});
      setOpen(true);
    };
    window.addEventListener('ax:open-inquiry', onOpen);
    return () => window.removeEventListener('ax:open-inquiry', onOpen);
  }, [markets]);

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

  /* Auto-close 6s after success */
  useEffect(() => {
    if (status !== 'sent') return;
    autoCloseRef.current = setTimeout(close, 6000);
    return () => {
      if (autoCloseRef.current) clearTimeout(autoCloseRef.current);
    };
  }, [status, close]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    const next: Errors = {};
    if (!data.name?.trim()) next.name = 'Please enter your full name.';
    if ((data.email ?? '').trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email ?? '')) next.email = 'Please enter a valid email address.';
    if ((data.phone ?? '').replace(/\D/g, '').length < 6) next.phone = 'Please enter a valid phone number.';
    if (!data.message?.trim()) next.message = 'Tell us a little about what you are looking for.';
    if (!privacyConsent) next.privacy = 'Please accept the privacy policy to continue.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus('sending');
    let recaptchaToken = 'demo-token';
    const key = siteConfig.features.recaptchaKey;
    try {
      const grecaptcha = (window as unknown as { grecaptcha?: { execute: (k: string, o: object) => Promise<string> } }).grecaptcha;
      if (key && !key.startsWith('[') && grecaptcha) recaptchaToken = await grecaptcha.execute(key, { action: 'inquiry' });
    } catch {
      /* token stays placeholder in demo */
    }

    try {
      const input = {
        fullName: data.name ?? '',
        email: data.email ?? '',
        phoneCountryCode: country.dial,
        phone: data.phone ?? '',
        countryOfInterest,
        enquiryPurpose: subject,
        message: data.message ?? '',
        consentPrivacy: privacyConsent,
        consentMarketing: consent,
        honeypot: data.website ?? '',
        recaptchaToken,
        sourcePage: typeof window !== 'undefined' ? window.location.pathname : undefined,
      };
      const result = subject === 'Partnerships' ? await submitPartnershipRequest(input) : await submitEnquiry(input);
      if (!result.ok) {
        // Not saved: keep typed values, show an accessible error, still offer WhatsApp.
        setWhatsappLink(buildWhatsAppLink({ name: data.name, interest: countryOfInterest, message: data.message }));
        setErrors({ message: result.formError ?? 'Your enquiry was not saved. Please try again, or continue to WhatsApp below.' });
        setStatus('idle');
        return;
      }
      const link = buildWhatsAppLink({ name: data.name, interest: countryOfInterest, message: data.message });
      setWhatsappLink(link);
      setTicket(result.ticketNumber);
      submittedIdentityRef.current = { name: data.name ?? '', phone: data.phone ?? '', phoneCountryCode: country.dial };
      // Preview flow: close this modal and open the chat preview, reusing
      // the name/phone just submitted (no real WhatsApp yet).
      waTimerRef.current = setTimeout(() => {
        close();
        window.dispatchEvent(
          new CustomEvent('ax:open-chat', {
            detail: { ...submittedIdentityRef.current, source: window.location.pathname },
          }),
        );
      }, 1500);
    } catch {
      setWhatsappLink(buildWhatsAppLink({ name: data.name, interest: countryOfInterest, message: data.message }));
      setErrors({ message: 'Your enquiry was not saved. Please try again, or continue to WhatsApp below.' });
      setStatus('idle');
      return;
    }
    setStatus('sent');
  };

  if (!open) return null;

  const fieldErr = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`inq-${key}-error`} className="mt-1.5 text-xs font-medium text-[#b03a2e]" role="alert">{errors[key]}</p>
    ) : null;

  const labelCls = 'block text-[10px] font-bold uppercase tracking-[0.18em] text-brand-blue-deep';

  return (
    <div className="fixed inset-0 z-[115] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="inquiry-title">
      <button aria-label="Close inquiry dialog" onClick={close} className="absolute inset-0 bg-[#0B1F2A]/72 backdrop-blur-md" />

      <div
        ref={panelRef}
        className="ax-modal-in relative grid max-h-[94dvh] w-full max-w-[64rem] overflow-hidden rounded-[20px] bg-paper-2 shadow-2xl md:grid-cols-[42%_58%]"
      >
        {/* Left dark panel */}
        <aside className="relative hidden flex-col justify-end overflow-hidden bg-night p-8 text-[#f5f2ec] md:flex" aria-hidden="false">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LEFT_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F2A] via-[#0B1F2A]/45 to-transparent" aria-hidden="true" />
          <div className="relative">
            <p className="text-[11px] font-bold uppercase tracking-eyebrow text-brand-green">Inquire</p>
            <h2 id="inquiry-title" className="mt-3 font-display text-[34px] font-light leading-[1.12]">
              {projectName || 'Begin your inquiry'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Tell us the destination and what you are considering — an advisor will confirm current
              availability, prices and next steps with the relevant parties.
            </p>
            <p className="mt-7 text-[11px] leading-relaxed text-white/45">{siteConfig.brand.disclaimer}</p>
          </div>
        </aside>

        {/* Right form / success */}
        <div className="relative max-h-[94dvh] overflow-y-auto p-6 sm:p-9">
          <button
            onClick={close}
            aria-label="Close"
            className="absolute end-5 top-5 z-10 rounded-full border border-[var(--line)] p-3.5 text-ink transition-colors hover:border-brand-teal hover:text-brand-blue-deep"
          >
            <X className="h-4 w-4" />
          </button>

          {status === 'sent' ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center px-4 text-center">
              <svg viewBox="0 0 80 80" className="h-24 w-24" aria-hidden="true">
                <circle cx="40" cy="40" r="35" fill="none" stroke="#0B7A5F" strokeWidth="2.5" className="ax-success-circle" />
                <path d="M27 41 L37 51 L54 32" fill="none" stroke="#52616B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="ax-success-check" />
              </svg>
              <h3 className="mt-7 font-display text-[32px] font-light text-ink">Thank you — inquiry received.</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-2">
                An advisor from {siteConfig.brand.fullName} will be in touch shortly. Keep your ticket number
                for reference. Next, a short preview chat will open so we can narrow down what you’re looking
                for — it reuses the details you just entered.
              </p>
              <button
                type="button"
                onClick={() => {
                  close();
                  window.dispatchEvent(
                    new CustomEvent('ax:open-chat', {
                      detail: { ...submittedIdentityRef.current, source: window.location.pathname },
                    }),
                  );
                }}
                className="ax-btn ax-btn-brand mt-6 !h-12"
              >
                Answer a few questions
              </button>
              <p className="mt-5 rounded-full border border-[var(--line)] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue-deep tabular-nums">
                Ticket {ticket}
              </p>
              <button onClick={close} className="ax-btn ax-btn-dark mt-9 !h-12">
                Close
              </button>
            </div>
          ) : (
            <>
              <p className="text-[11px] font-bold uppercase tracking-eyebrow text-brand-blue-deep md:hidden">Inquire — {projectName || siteConfig.brand.fullName}</p>
              <h3 className="mt-2 font-display text-[28px] font-light leading-tight text-ink md:mt-0">
                {projectName ? `Inquire about ${projectName}` : 'Start a conversation'}
              </h3>

              <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
                {/* Honeypot */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                <div>
                  <label htmlFor="inq-name" className={labelCls}>Full name *</label>
                  <input ref={firstFieldRef} id="inq-name" name="name" autoComplete="name" placeholder="Your full name" aria-required="true" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'inq-name-error' : undefined} className={cn('ax-field', errors.name && 'is-invalid')} />
                  {fieldErr('name')}
                </div>
                <div>
                  <label htmlFor="inq-email" className={labelCls}>Email (optional)</label>
                  <input id="inq-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'inq-email-error' : undefined} className={cn('ax-field', errors.email && 'is-invalid')} />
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
                      aria-required="true"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'inq-phone-error' : undefined}
                      className={cn('ax-field flex-1', errors.phone && 'is-invalid')}
                    />
                  </div>
                  {fieldErr('phone')}
                </div>
                <div>
                  <label htmlFor="inq-subject" className={labelCls}>Enquiry purpose</label>
                  <div className="relative">
                    <select
                      id="inq-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="ax-field appearance-none pe-10"
                    >
                      {SUBJECTS.map((s) => (<option key={s}>{s}</option>))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute end-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2" />
                  </div>
                </div>
                <div>
                  <label htmlFor="inq-country" className={labelCls}>Country of interest</label>
                  <div className="relative">
                    <select
                      id="inq-country"
                      value={countryOfInterest}
                      onChange={(e) => setCountryOfInterest(e.target.value)}
                      className="ax-field appearance-none pe-10"
                    >
                      {markets.map((m) => (
                        <option key={m.id} value={m.label}>
                          {m.label}
                        </option>
                      ))}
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
                    placeholder="Which project or market are you interested in?"
                    aria-required="true"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'inq-message-error' : undefined}
                    className={cn('ax-field resize-none', errors.message && 'is-invalid')}
                  />
                  {fieldErr('message')}
                </div>

                {/* Required privacy consent */}
                <div className="pt-1">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={privacyConsent}
                      aria-invalid={Boolean(errors.privacy)}
                      aria-describedby={errors.privacy ? 'inq-privacy-error' : undefined}
                      aria-label="Privacy policy consent (required)"
                      onClick={() => setPrivacyConsent((v) => !v)}
                      className={cn('ax-consent-box mt-0.5', privacyConsent && 'is-on')}
                    >
                      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" aria-hidden="true">
                        <path d="M4 10.5 L8.5 15 L16 5.5" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                      </svg>
                    </button>
                    <p className="text-[13px] leading-relaxed text-ink-2">
                      I agree to the{' '}
                      <a href="/privacy-policy" onClick={close} className="font-semibold text-brand-blue-deep underline underline-offset-2">privacy policy</a>{' '}
                      and to be contacted about my inquiry. *
                    </p>
                  </div>
                  {fieldErr('privacy')}
                </div>

                {/* Optional, never required */}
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
                    Send me market notes and new launches. Optional — you can withdraw anytime via{' '}
                    <a href="/contact" onClick={close} className="font-semibold text-brand-blue-deep underline underline-offset-2">preferences</a>.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="ax-btn ax-btn-brand w-full !h-[3.4rem] disabled:opacity-70"
                >
                  {status === 'sending' ? (
                    <>
                      <span className="ax-spinner" aria-hidden="true" /> Sending…
                    </>
                  ) : (
                    <>
                      Submit Enquiry <ArrowUpRight className="h-4 w-4" />
                    </>
                  )}
                </button>
                {errors.message && whatsappLink ? (
                  <p className="text-center text-sm text-ink-2" role="status">
                    Your enquiry was not saved.{' '}
                    <WhatsAppButton href={whatsappLink} label="Continue to WhatsApp" variant="inline" />
                  </p>
                ) : null}
                <p className="text-center text-xs text-ink-2">
                  An advisor will reply by email or phone, as you prefer.
                </p>
                <span className="sr-only">
                  <Check className="h-3 w-3" />
                </span>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
