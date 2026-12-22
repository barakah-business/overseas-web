/**
 * Global shared copy for the whole site.
 * Single source of truth — config/site.ts re-exports what the UI needs.
 */

export const globalCopy = {
  topStrip: 'International Property & Business Advisory | Türkiye · UAE · United Kingdom · Greece',
  searchPlaceholder: 'Search properties, locations, projects and insights...',
  searchEmpty: 'No results found. Try another location, destination or keyword.',
  searchPopular: 'Popular searches',
  searchPopularExamples: ['Dubai Marina', 'Istanbul', 'London', 'Off-plan'],
  footerTagline:
    'Connecting international buyers and investors with property opportunities across borders.',
  footerLegal: ['Privacy Policy', 'Terms & Conditions', 'Disclaimer', 'Cookie Policy'],
  globalDisclaimer:
    'Property information, prices, availability, payment plans and completion dates are subject to confirmation by the relevant seller, developer or authorised local representative. Property investment involves risk; values and rental income can rise or fall. Nothing on this website constitutes legal, tax, immigration or regulated financial advice.',
  ctaLabels: [
    'Explore Properties',
    'Explore Destinations',
    'Speak to an Advisor',
    'Enquire Now',
    'View Details',
    'Download Guide',
    'Become a Partner',
    'Submit Enquiry',
    'WhatsApp Us',
  ],
} as const;

export type GlobalCopy = typeof globalCopy;

/** Dynamic-year footer copyright. */
export function footerCopyright(year: number): string {
  return `© ${year} Overseas Property & Business Consultants. All rights reserved.`;
}
