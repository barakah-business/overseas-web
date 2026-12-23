'use server';

/**
 * Form write path — Next.js Server Actions only (no client fetch to a
 * separate API host). Pipeline per action:
 *   Zod validation → honeypot → rate limit → reCAPTCHA v3 → Payload
 *   Local API write to FormSubmissions → notification email → ticket.
 * Typed results only; DB/stack errors are never leaked to the client.
 */
import { headers } from 'next/headers';
import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { getPayloadClient, hasDatabaseConfig, isStorageConfigured } from './payload';

export type FormResult =
  | { ok: true; ticketNumber: string }
  | { ok: false; fieldErrors?: Record<string, string>; formError?: string };

export interface FormInput {
  fullName: string;
  email?: string;
  phoneCountryCode?: string;
  phone: string;
  countryOfInterest?: string;
  enquiryPurpose?: string;
  message: string;
  consentPrivacy: boolean;
  consentMarketing?: boolean;
  honeypot?: string;
  recaptchaToken?: string;
  sourcePage?: string;
  companyName?: string;
  cvLink?: string;
}

const cleanText = (v: string, max: number) =>
  v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

const baseSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(100),
  // Optional: validated for format only when provided.
  email: z
    .string()
    .trim()
    .max(254)
    .optional()
    .default('')
    .refine((v) => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), 'Please enter a valid email address.'),
  phoneCountryCode: z.string().trim().max(8).optional().default(''),
  phone: z
    .string()
    .trim()
    .min(6, 'Please enter a valid phone number.')
    .max(32)
    .refine((v) => v.replace(/\D/g, '').length >= 6, 'Please enter a valid phone number.'),
  countryOfInterest: z.string().trim().max(120).optional().default(''),
  enquiryPurpose: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(1, 'Please tell us a little about what you are looking for.').max(4000),
  consentPrivacy: z.literal(true, { errorMap: () => ({ message: 'Please accept the privacy policy to continue.' }) }),
  consentMarketing: z.boolean().optional().default(false),
  honeypot: z.string().optional().default(''),
  recaptchaToken: z.string().optional().default(''),
  sourcePage: z.string().trim().max(300).optional().default(''),
  companyName: z.string().trim().max(160).optional().default(''),
  cvLink: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine(
      (v) => !v || /^https?:\/\/[^\s]+$/i.test(v),
      'Enter a valid link beginning with https://, or leave this blank.',
    ),
});

type Parsed = z.infer<typeof baseSchema>;

// --- rate limit: per IP + formKey, in-memory (single Next container; see AGENTS.md) ---
const buckets = new Map<string, number[]>();
async function clientIp(): Promise<string> {
  try {
    const h = await headers();
    const fwd = h.get('x-forwarded-for')?.split(',')[0]?.trim();
    return fwd || h.get('x-real-ip') || 'unknown';
  } catch {
    return 'unknown';
  }
}
async function rateLimited(formKey: string): Promise<boolean> {
  const key = `${await clientIp()}:${formKey}`;
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  hits.push(now);
  buckets.set(key, hits);
  return hits.length > 5;
}

// --- reCAPTCHA v3 (secret from env; unset = dev/no-op with score null) ---
async function verifyRecaptcha(token: string): Promise<{ ok: boolean; score: number | null }> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return { ok: true, score: null };
  if (!token) return { ok: false, score: null };
  try {
    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean; score?: number };
    if (!data.success) return { ok: false, score: null };
    const score = typeof data.score === 'number' ? data.score : null;
    return { ok: score == null || score >= 0.5, score };
  } catch {
    return { ok: false, score: null };
  }
}

function makeTicket(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `OPBC-${new Date().getFullYear()}-${rand}`;
}

async function submit(
  formKey: 'enquiry' | 'contact' | 'careers' | 'partnership',
  input: FormInput,
  attachment?: File | null,
): Promise<FormResult> {
  const parsed = baseSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, fieldErrors };
  }
  const data: Parsed = parsed.data;

  // Honeypot tripped: silently pretend success, write nothing.
  if (data.honeypot.trim()) return { ok: true, ticketNumber: makeTicket() };

  if (await rateLimited(formKey)) {
    return { ok: false, formError: 'Too many submissions. Please try again in a few minutes.' };
  }

  const recaptcha = await verifyRecaptcha(data.recaptchaToken);
  if (!recaptcha.ok) return { ok: false, formError: 'Verification failed. Please try again.' };

  if (attachment && attachment.size > 0 && !isStorageConfigured()) {
    return { ok: false, formError: 'File upload is not available right now — please use the “Link to CV / portfolio” field instead.' };
  }

  if (!hasDatabaseConfig()) {
    return { ok: false, formError: 'Something went wrong sending your enquiry. Please try again in a moment.' };
  }

  const ticketNumber = makeTicket();
  try {
    const payload = await getPayloadClient();

    let attachmentId: string | undefined;
    if (attachment && attachment.size > 0 && isStorageConfigured()) {
      const buf = Buffer.from(await attachment.arrayBuffer());
      const media = await payload.create({
        collection: 'media',
        data: { alt: `${data.fullName} — ${formKey} attachment` },
        file: {
          data: buf,
          mimetype: attachment.type || 'application/octet-stream',
          name: attachment.name || 'attachment',
          size: attachment.size,
        },
        overrideAccess: true,
      });
      attachmentId = String((media as { id: string }).id);
    }

    const doc = await payload.create({
      collection: 'form-submissions',
      data: {
        formKey,
        ticketNumber,
        fullName: cleanText(data.fullName, 100),
        email: data.email ? data.email.toLowerCase() : undefined,
        phoneCountryCode: data.phoneCountryCode || undefined,
        phone: cleanText(data.phone, 32),
        countryOfInterest: cleanText(data.countryOfInterest, 120) || undefined,
        enquiryPurpose: cleanText(data.enquiryPurpose, 120) || undefined,
        companyName: cleanText(data.companyName, 160) || undefined,
        cvLink: data.cvLink || undefined,
        attachment: attachmentId,
        message: data.message.slice(0, 4000),
        consentPrivacy: true,
        consentAt: new Date().toISOString(),
        consentMarketing: Boolean(data.consentMarketing),
        honeypot: '',
        recaptchaScore: recaptcha.score ?? undefined,
        sourcePage: cleanText(data.sourcePage, 300) || undefined,
        status: 'new',
      },
      overrideAccess: true,
      depth: 0,
    });

    // Notification email (best-effort; failure never fails the submission).
    try {
      const to = process.env.FORM_NOTIFICATION_EMAIL || process.env.SMTP_FROM;
      if (to) {
        await payload.sendEmail({
          to,
          subject: `New ${formKey} submission — ${ticketNumber}`,
          text: [
            `Ticket: ${ticketNumber}`,
            `Form: ${formKey}`,
            `Name: ${data.fullName}`,
            `Email: ${data.email || '(not provided)'}`,
            `Phone: ${data.phoneCountryCode ? `${data.phoneCountryCode} ` : ''}${data.phone}`,
            `Country of interest: ${data.countryOfInterest || '—'}`,
            `Purpose: ${data.enquiryPurpose || '—'}`,
            `Source page: ${data.sourcePage || '—'}`,
            '',
            cleanText(data.message, 2000),
            '',
            `Submission id: ${(doc as { id: string }).id}`,
          ].join('\n'),
          replyTo: data.email || undefined,
        });
      }
    } catch {
      /* logged by Payload email adapter; submission already persisted */
    }

    try {
      revalidateTag('form-submissions');
      revalidatePath('/admin');
    } catch {
      /* outside request context */
    }
    return { ok: true, ticketNumber };
  } catch {
    return { ok: false, formError: 'Something went wrong sending your enquiry. Please try again in a moment.' };
  }
}

export async function submitEnquiry(input: FormInput): Promise<FormResult> {
  return submit('enquiry', input);
}

export async function submitContact(input: FormInput): Promise<FormResult> {
  return submit('contact', input);
}

export async function submitCareerApplication(input: FormInput, attachment?: File | null): Promise<FormResult> {
  return submit('careers', input, attachment ?? null);
}

export async function submitPartnershipRequest(input: FormInput): Promise<FormResult> {
  return submit('partnership', input);
}

// ---------------------------------------------------------------- admin helpers (authenticated)
async function requireStaff() {
  const payload = await getPayloadClient();
  const h = await headers();
  const { user } = await payload.auth({ headers: h });
  const role = (user as { role?: string } | null)?.role;
  if (!user || (role !== 'admin' && role !== 'editor')) return null;
  return { payload, role, user };
}

function csvEscape(v: unknown): string {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function exportSubmissionsCsv(filters?: {
  status?: string;
  countryOfInterest?: string;
  enquiryPurpose?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<{ ok: true; csv: string; filename: string } | { ok: false; error: string }> {
  if (!hasDatabaseConfig()) return { ok: false, error: 'Database is not configured.' };
  const staff = await requireStaff().catch(() => null);
  if (!staff) return { ok: false, error: 'Not authorised.' };
  try {
    const where: Record<string, unknown> = {};
    if (filters?.status) where.status = { equals: filters.status };
    if (filters?.countryOfInterest) where.countryOfInterest = { equals: filters.countryOfInterest };
    if (filters?.enquiryPurpose) where.enquiryPurpose = { equals: filters.enquiryPurpose };
    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {
        ...(filters.dateFrom ? { greater_than_equal: filters.dateFrom } : {}),
        ...(filters.dateTo ? { less_than_equal: filters.dateTo } : {}),
      };
    }
    const res = await staff.payload.find({
      collection: 'form-submissions',
      limit: 1000,
      sort: '-createdAt',
      depth: 1,
      where: where as never,
      overrideAccess: false,
      user: staff.user,
    });
    const header = ['ticketNumber', 'createdAt', 'fullName', 'email', 'phoneCountryCode', 'phone', 'countryOfInterest', 'enquiryPurpose', 'formKey', 'status', 'assignedTo', 'consentPrivacy', 'consentMarketing', 'recaptchaScore', 'sourcePage', 'message'];
    const rows = (res.docs as Record<string, unknown>[]).map((d) =>
      [
        d.ticketNumber, d.createdAt, d.fullName, d.email, d.phoneCountryCode, d.phone,
        d.countryOfInterest, d.enquiryPurpose, d.formKey, d.status,
        d.assignedTo && typeof d.assignedTo === 'object' ? ((d.assignedTo as Record<string, unknown>).email ?? '') : (d.assignedTo ?? ''),
        d.consentPrivacy, d.consentMarketing, d.recaptchaScore, d.sourcePage, d.message,
      ].map(csvEscape).join(','),
    );
    return {
      ok: true,
      csv: [header.join(','), ...rows].join('\n'),
      filename: `form-submissions-${new Date().toISOString().slice(0, 10)}.csv`,
    };
  } catch {
    return { ok: false, error: 'Export failed.' };
  }
}

export async function markSubmissionStatus(
  id: string,
  status: 'contacted' | 'closed' | 'new',
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!hasDatabaseConfig()) return { ok: false, error: 'Database is not configured.' };
  const staff = await requireStaff().catch(() => null);
  if (!staff) return { ok: false, error: 'Not authorised.' };
  try {
    await staff.payload.update({ collection: 'form-submissions', id, data: { status }, overrideAccess: false, user: staff.user });
    return { ok: true };
  } catch {
    return { ok: false, error: 'Update failed.' };
  }
}
