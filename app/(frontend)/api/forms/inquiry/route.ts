import { NextResponse } from 'next/server';
import { submitEnquiry, submitPartnershipRequest, submitCareerApplication, submitContact } from '@/src/server/actions';

/**
 * Legacy compatibility endpoint (POST /api/forms/inquiry).
 * Public forms now use Server Actions directly; this handler remains for
 * external webhooks/clients and delegates to the SAME server functions
 * used by the actions (no duplicated logic). Validates via the shared
 * Zod schema inside the actions.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid payload' }, { status: 400 });
  }

  const str = (k: string) => (typeof body[k] === 'string' ? (body[k] as string) : '');
  const subject = str('subject');
  const phoneRaw = str('phone');
  const dialMatch = phoneRaw.match(/^(\+\d{1,4})\s*(.*)$/);
  const input = {
    fullName: str('name') || str('fullName'),
    email: str('email'),
    phoneCountryCode: dialMatch?.[1] ?? '',
    phone: dialMatch?.[2] ?? phoneRaw,
    countryOfInterest: str('countryOfInterest'),
    enquiryPurpose: subject,
    message: str('message'),
    consentPrivacy: body.privacyConsent === true,
    consentMarketing: body.marketingConsent === true,
    honeypot: str('website'),
    recaptchaToken: str('recaptchaToken'),
    sourcePage: str('sourcePage'),
    cvLink: str('cvLink'),
  };

  const result =
    subject === 'Partnerships'
      ? await submitPartnershipRequest(input)
      : subject === 'Careers'
        ? await submitCareerApplication(input)
        : subject === 'Collection' || subject === 'Customer Support'
          ? await submitContact(input)
          : await submitEnquiry(input);

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.formError ?? 'Validation failed', fieldErrors: result.fieldErrors },
      { status: result.fieldErrors ? 422 : 400 },
    );
  }
  return NextResponse.json({ ok: true, reference: result.ticketNumber, ticketNumber: result.ticketNumber });
}
