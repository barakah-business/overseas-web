export interface LegalLink {
  label: string;
  /** Null until the legal page exists. */
  href: string | null;
  /** Legal pages are stubbed until the client supplies them. */
  stub: true;
}

/** Marker shown next to stub legal links. */
export const LEGAL_REVIEW_REQUIRED = 'LEGAL REVIEW REQUIRED';

/** Legal links — href null until the legal pages exist. */
export const legalLinks: LegalLink[] = [
  { label: 'Privacy Policy', href: null, stub: true },
  { label: 'Terms & Conditions', href: null, stub: true },
  { label: 'Disclaimer', href: null, stub: true },
  { label: 'Cookie Policy', href: null, stub: true },
];
