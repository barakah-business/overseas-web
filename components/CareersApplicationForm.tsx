'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import CountryCodePicker, { type CountryCode } from './CountryCodePicker';
import type { Market } from '@/lib/siteTypes';
import { submitCareerApplication } from '@/src/server/actions';
import { LEGAL_REVIEW_REQUIRED } from '@/data/legal';
import { cn } from '@/lib/utils';

/**
 * Speculative application form (/careers, section 4).
 *
 * No secure CV-upload endpoint exists, so instead of accepting file
 * uploads the form takes a "Link to CV/portfolio" URL field. Submissions
 * POST to the existing inquiry stub (/api/forms/inquiry) with subject
 * "Careers"; privacy consent is required before submission.
 */

type Status = 'idle' | 'sending' | 'sent' | 'error';
type Errors = Partial<Record<'name' | 'email' | 'phone' | 'message' | 'cvLink' | 'privacy', string>>;

export default function CareersApplicationForm({ markets }: { markets: Market[] }) {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState('');
  const [country, setCountry] = useState<CountryCode>({ iso: 'GB', name: 'United Kingdom', dial: '+44' });
  const [location, setLocation] = useState(markets.find((m) => m.status === 'live')?.id ?? '');
  const [consent, setConsent] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    const next: Errors = {};
    if (!data.name?.trim()) next.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email ?? '')) next.email = 'Please enter a valid email address.';
    if ((data.phone ?? '').replace(/\D/g, '').length < 6) next.phone = 'Please enter a valid phone number.';
    if (!data.message?.trim()) next.message = 'Tell us about yourself and the kind of role you are interested in.';
    if (!consent) next.privacy = 'Please accept the privacy policy to continue.';
    const cvLink = (data.cvLink ?? '').trim();
    if (cvLink) {
      try {
        const url = new URL(cvLink);
        if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error();
      } catch {
        next.cvLink = 'Enter a valid link beginning with https://, or leave this blank.';
      }
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus('sending');
    const market = markets.find((m) => m.id === location);
    try {
      const result = await submitCareerApplication({
        fullName: data.name ?? '',
        email: data.email ?? '',
        phoneCountryCode: country.dial,
        phone: data.phone ?? '',
        countryOfInterest: market?.label ?? '',
        enquiryPurpose: 'Careers',
        cvLink,
        message: data.message ?? '',
        consentPrivacy: consent,
        consentMarketing: false,
        honeypot: data.website ?? '',
        recaptchaToken: '',
        sourcePage: '/careers',
      });
      if (!result.ok) {
        setStatus('idle');
        return;
      }
      setReference(result.ticketNumber);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="rounded-[16px] border border-[var(--line)] bg-paper-2 px-6 py-12 text-center" role="status">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-teal text-white">
          <Check className="h-6 w-6" aria-hidden="true" />
        </span>
        <h3 className="mt-5 font-display text-[28px] font-light text-ink">Application received.</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-2">
          Thank you for registering your interest. We’ll be in touch if a suitable opportunity comes up.
        </p>
        {reference ? (
          <p className="mt-5 inline-block rounded-full border border-[var(--line)] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue-deep tabular-nums">
            Reference {reference}
          </p>
        ) : null}
      </div>
    );
  }

  const fieldErr = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`app-${key}-error`} className="mt-1.5 text-xs font-medium text-[#b03a2e]" role="alert">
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
          Something went wrong sending your application. Please try again in a moment.
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="app-name" className={labelCls}>
            Full name *
          </label>
          <input
            id="app-name"
            name="name"
            autoComplete="name"
            placeholder="Your full name"
            aria-required="true"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'app-name-error' : undefined}
            className={cn('ax-field', errors.name && 'is-invalid')}
          />
          {fieldErr('name')}
        </div>
        <div>
          <label htmlFor="app-email" className={labelCls}>
            Email *
          </label>
          <input
            id="app-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'app-email-error' : undefined}
            className={cn('ax-field', errors.email && 'is-invalid')}
          />
          {fieldErr('email')}
        </div>
        <div>
          <span className={labelCls} id="app-phone-label">
            Phone *
          </span>
          <div className="flex items-end gap-3" role="group" aria-labelledby="app-phone-label">
            <CountryCodePicker value={country} onChange={setCountry} />
            <input
              id="app-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Phone number"
              aria-label="Phone number"
              aria-required="true"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'app-phone-error' : undefined}
              className={cn('ax-field flex-1', errors.phone && 'is-invalid')}
            />
          </div>
          {fieldErr('phone')}
        </div>
        <div>
          <label htmlFor="app-location" className={labelCls}>
            Location of interest
          </label>
          <div className="relative">
            <select
              id="app-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="ax-field appearance-none pe-10"
            >
              {markets.map((m) => (
                <option key={m.id} value={m.id} disabled={m.status === 'coming-soon'}>
                  {m.status === 'coming-soon' ? `${m.label} — coming soon` : m.label}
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
        <label htmlFor="app-cvlink" className={labelCls}>
          Link to CV / portfolio
        </label>
        <input
          id="app-cvlink"
          name="cvLink"
          type="url"
          inputMode="url"
          placeholder="https://…"
          aria-invalid={Boolean(errors.cvLink)}
          aria-describedby={errors.cvLink ? 'app-cvLink-error' : undefined}
          className={cn('ax-field', errors.cvLink && 'is-invalid')}
        />
        <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
          We don’t accept file uploads here — paste a link to your CV or portfolio instead.
        </p>
        {fieldErr('cvLink')}
      </div>

      <div className="mt-5">
        <label htmlFor="app-message" className={labelCls}>
          Message *
        </label>
        <textarea
          id="app-message"
          name="message"
          rows={4}
          placeholder="Tell us about yourself and the kind of role you are interested in."
          aria-required="true"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'app-message-error' : undefined}
          className={cn('ax-field resize-none', errors.message && 'is-invalid')}
        />
        {fieldErr('message')}
      </div>

      <div className="mt-6">
        <label className="flex cursor-pointer items-start gap-3" htmlFor="app-privacy">
          <input
            id="app-privacy"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-required="true"
            aria-invalid={Boolean(errors.privacy)}
            aria-describedby={errors.privacy ? 'app-privacy-error' : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[#0B7A5F]"
          />
          <span className="text-[13px] leading-relaxed text-ink-2">
            I agree to the privacy policy and to be contacted about my application. *{' '}
            <span className="text-ink-2/70">(Privacy policy — {LEGAL_REVIEW_REQUIRED})</span>
          </span>
        </label>
        {fieldErr('privacy')}
      </div>

      <button type="submit" disabled={status === 'sending'} className="ax-btn ax-btn-brand mt-7 disabled:opacity-70">
        {status === 'sending' ? (
          <>
            <span className="ax-spinner" aria-hidden="true" /> Sending…
          </>
        ) : (
          <>
            Send speculative application <ArrowUpRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
