import { siteConfig } from '@/config/site';

/**
 * Single source for WhatsApp: the business number lives in
 * `siteConfig.brand.whatsappNumber` (config/site.ts) — override for other
 * environments with NEXT_PUBLIC_WHATSAPP_NUMBER if ever needed.
 * Links use wa.me/<digits-only-international>. The message summary sent
 * to WhatsApp contains ONLY name, interest/market and the visitor's
 * message — never email/phone or other personal data.
 */
export const WHATSAPP_NUMBER: string =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || siteConfig.brand.whatsappNumber.replace(/\D/g, '');

export function buildWhatsAppLink(input: {
  name?: string;
  interest?: string;
  message?: string;
}): string {
  const name = (input.name || '').trim();
  const interest = (input.interest || '').trim();
  const message = (input.message || '').trim();
  const lines = [
    'Hello, I would like to enquire about a property.',
    name ? `Name: ${name}` : null,
    interest ? `Interest: ${interest}` : null,
    message ? `Message: ${message}` : null,
  ].filter(Boolean);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export const WHATSAPP_GENERIC_LINK = `https://wa.me/${WHATSAPP_NUMBER}`;
