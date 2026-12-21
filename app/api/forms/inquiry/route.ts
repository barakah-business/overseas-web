import { NextResponse } from 'next/server';
import { brandConfig } from '@/config/brand';

/**
 * Inquiry stub endpoint (POST /api/forms/inquiry).
 * Production: verify the reCAPTCHA v3 token with
 * brandConfig.features.recaptchaKey, rate-limit, then persist/CRM-forward.
 * The honeypot field `website` silently swallows bots.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid payload' }, { status: 400 });
  }

  if (typeof body.website === 'string' && body.website.length > 0) {
    return NextResponse.json({ ok: true }); // honeypot tripped — pretend success
  }

  const required = ['name', 'email', 'phone', 'message'] as const;
  const missing = required.filter((k) => !String(body[k] ?? '').trim());
  if (missing.length) {
    return NextResponse.json({ ok: false, error: `Missing: ${missing.join(', ')}` }, { status: 422 });
  }

  void brandConfig.features.recaptchaKey; // ← siteverify call goes here
  return NextResponse.json({
    ok: true,
    reference: `OPBC-${Date.now().toString(36).toUpperCase()}`,
  });
}
