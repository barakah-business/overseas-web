'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import CountryCodePicker, { type CountryCode } from './CountryCodePicker';
import type { Market } from '@/lib/siteTypes';
import { submitContact } from '@/src/server/actions';
import { buildWhatsAppLink } from '@/lib/whatsapp';
import { LEGAL_REVIEW_REQUIRED } from '@/data/legal';
import { cn } from '@/lib/utils';

/**
 * Contact enquiry form (/contact, section 2).
 *
 * Posts to the existing inquiry stub (/api/forms/inquiry) with the
 * destination (countryOfInterest) and purpose (subject) used for routing.
 * Includes the honeypot field and a reCAPTCHA v3 stub token (real
 * siteverify happens server-side once a key is configured). Privacy
 * consent is required; marketing consent is optional and unticked.
 * On any request error the form shows an error state — it never fakes
 * success.
 */

const PURPOSES = ['Sales', 'Leasing', 'Customer Support', 'Collection', 'Brokers'] as const;

type Status = 'idle' | 'sending' | 'sent' | 'error';
type Errors = Partial<Record<'name' | 'email' | 'phone' | 'message' | 'privacy', string>>;

export default function ContactForm({ markets }: { markets: Market[] }) {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState('');
  const [country, setCountry] = useState<CountryCode>({ iso: 'GB', name: 'United Kingdom', dial: '+44' });
  const [countryOfInterest, setCountryOfInterest] = useState(markets.find((m) => m.id === 'turkiye')?.label ?? '');
  const [purpose, setPurpose] = useState<(typeof PURPOSES)[number]>('Sales');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [whatsappLink, setWhatsappLink] = useState('');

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
    try {
      const result = await submitContact({
        fullName: data.name ?? '',
        email: data.email ?? '',
        phoneCountryCode: country.dial,
        phone: data.phone ?? '',
        countryOfInterest,
        enquiryPurpose: purpose,
        message: data.message ?? '',
        consentPrivacy: privacyConsent,
        consentMarketing: marketingConsent,
        honeypot: data.website ?? '',
        recaptchaToken: (data as Record<string, string>).recaptchaToken ?? '',
        sourcePage: '/contact',
      });
      if (!result.ok) {
        // Keep typed values (inputs are uncontrolled) and still offer WhatsApp.
        setWhatsappLink(buildWhatsAppLink({ name: data.name, interest: countryOfInterest, message: data.message }));
        if (result.fieldErrors) {
          const fe = result.fieldErrors;
          setErrors({
            name: fe.fullName,
            email: fe.email,
            phone: fe.phone,
            message: fe.message,
            privacy: fe.consentPrivacy,
          });
          setStatus('idle');
        } else {
          setStatus('error');
        }
        return;
      }
      const link = buildWhatsAppLink({ name: data.name, interest: countryOfInterest, message: data.message });
      setWhatsappLink(link);
      setReference(result.ticketNumber);
      setStatus('sent');
      // Same-tab redirect (no popup blocker); the visible link below is the fallback.
      window.setTimeout(() => window.location.assign(link), 1500);
    } catch {
      setWhatsappLink(buildWhatsAppLink({ name: data.name, interest: countryOfInterest, message: data.message }));
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="rounded-[16px] border border-[var(--line)] bg-paper-2 px-6 py-12 text-center" role="status">
        <svg viewBox="0 0 80 80" className="mx-auto h-20 w-20" aria-hidden="true">
          <circle cx="40" cy="40" r="35" fill="none" stroke="#0B7A5F" strokeWidth="2.5" className="ax-success-circle" />
          <path d="M27 41 L37 51 L54 32" fill="none" stroke="#0B7A5F" strokeWidth="2.5" className="ax-success-check" />
        </svg>
        <h3 className="mt-6 font-display text-[32px] font-light text-ink">Thank you — enquiry received.</h3>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-2">
          An advisor will be in touch shortly. Keep your ticket number for reference. WhatsApp will open with
          your message pre-filled — press Send in WhatsApp to send it there as well.
        </p>
        {whatsappLink ? (
          <p className="mt-5">
            <a href={whatsappLink} className="ax-btn ax-btn-brand" aria-label="Continue to WhatsApp with your enquiry message">
              Continue to WhatsApp
            </a>
          </p>
        ) : null}
        {reference ? (
          <p className="mt-5 inline-block rounded-full border border-[var(--line)] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue-deep tabular-nums">
            Ticket {reference}
          </p>
        ) : null}
        <div className="mt-8">
          <button
            type="button"
            onClick={() => {
              setStatus('idle');
              setErrors({});
              setReference('');
              setWhatsappLink('');
            }}
            className="ax-btn ax-btn-dark"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const fieldErr = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`contact-${key}-error`} className="mt-1.5 text-xs font-medium text-[#b03a2e]" role="alert">
        {errors[key]}
      </p>
    ) : null;

  const labelCls = 'block text-[10px] font-bold uppercase tracking-[0.18em] text-brand-blue-deep';

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-[16px] border border-[var(--line)] bg-paper-2 p-6 sm:p-9">
      {/* Honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {status === 'error' ? (
        <p role="alert" className="mb-6 rounded-[12px] border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#B03A2E]">
          Your enquiry was not saved — please check your details and try again, or continue to WhatsApp.
          {whatsappLink ? (
            <> <a href={whatsappLink} className="font-semibold underline underline-offset-2">Continue to WhatsApp</a></>
          ) : null}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelCls}>
            Full name *
          </label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Your full name"
            aria-required="true"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className={cn('ax-field', errors.name && 'is-invalid')}
          />
          {fieldErr('name')}
        </div>
        <div>
          <label htmlFor="contact-email" className={labelCls}>
            Email (optional)
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className={cn('ax-field', errors.email && 'is-invalid')}
          />
          {fieldErr('email')}
        </div>
        <div>
          <span className={labelCls} id="contact-phone-label">
            Phone *
          </span>
          <div className="flex items-end gap-3" role="group" aria-labelledby="contact-phone-label">
            <CountryCodePicker value={country} onChange={setCountry} />
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Phone number"
              aria-label="Phone number"
              aria-required="true"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
              className={cn('ax-field flex-1', errors.phone && 'is-invalid')}
            />
          </div>
          {fieldErr('phone')}
        </div>
        <div>
          <label htmlFor="contact-country" className={labelCls}>
            Country of interest
          </label>
          <div className="relative">
            <select
              id="contact-country"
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
            <ChevronDown
              className="pointer-events-none absolute end-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2"
              aria-hidden="true"
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-purpose" className={labelCls}>
            Enquiry purpose
          </label>
          <div className="relative">
            <select
              id="contact-purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as (typeof PURPOSES)[number])}
              className="ax-field appearance-none pe-10"
            >
              {PURPOSES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute end-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="contact-message" className={labelCls}>
          Message *
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          placeholder="Which destination, property or topic are you interested in?"
          aria-required="true"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          className={cn('ax-field resize-none', errors.message && 'is-invalid')}
        />
        {fieldErr('message')}
      </div>

      {/* Required privacy consent */}
      <div className="mt-6">
        <label className="flex cursor-pointer items-start gap-3" htmlFor="contact-privacy">
          <input
            id="contact-privacy"
            type="checkbox"
            checked={privacyConsent}
            onChange={(e) => setPrivacyConsent(e.target.checked)}
            aria-required="true"
            aria-invalid={Boolean(errors.privacy)}
            aria-describedby={errors.privacy ? 'contact-privacy-error' : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[#0B7A5F]"
          />
          <span className="text-[13px] leading-relaxed text-ink-2">
            I agree to the privacy policy and to be contacted about my enquiry. *{' '}
            <span className="text-ink-2/70">(Privacy policy — {LEGAL_REVIEW_REQUIRED})</span>
          </span>
        </label>
        {fieldErr('privacy')}
      </div>

      {/* Optional marketing consent — unticked by default */}
      <div className="mt-4">
        <label className="flex cursor-pointer items-start gap-3" htmlFor="contact-marketing">
          <input
            id="contact-marketing"
            type="checkbox"
            checked={marketingConsent}
            onChange={(e) => setMarketingConsent(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[#0B7A5F]"
          />
          <span className="text-[13px] leading-relaxed text-ink-2">
            Send me market notes and new launches. Optional — you can withdraw anytime.
          </span>
        </label>
      </div>

      <button type="submit" disabled={status === 'sending'} className="ax-btn ax-btn-brand mt-7 disabled:opacity-70">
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
      <p className="mt-3 text-xs text-ink-2">An advisor will reply by email or phone, as you prefer.</p>
    </form>
  );
}
