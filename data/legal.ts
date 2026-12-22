export interface LegalLink {
  label: string;
  /** Route of the legal stub page (null only if a page is ever removed). */
  href: string | null;
  /** Legal pages are placeholder templates until counsel supplies real text. */
  stub: true;
}

/** Marker shown next to stub legal links. */
export const LEGAL_REVIEW_REQUIRED = 'LEGAL REVIEW REQUIRED';

/** Legal links — stub routes exist; real text still requires legal review. */
export const legalLinks: LegalLink[] = [
  { label: 'Privacy Policy', href: '/privacy-policy', stub: true },
  { label: 'Terms & Conditions', href: '/terms', stub: true },
  { label: 'Disclaimer', href: '/disclaimer', stub: true },
  { label: 'Cookie Policy', href: '/cookie-policy', stub: true },
];
