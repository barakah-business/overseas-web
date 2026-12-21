/**
 * Lower-homepage content contracts + seed copy (written within the
 * client guardrails: no invented statistics, prices, offices or
 * testimonials; no developer-first-person language).
 */

/** Four service principles replace the old count-up stats module —
 *  no verified company numbers exist yet, so none are shown. */
export const servicePrinciples = [
  {
    title: 'Confirmed at source',
    text: 'Prices, availability and documents are confirmed with the relevant seller, developer or authorised local representative — not taken from listings at face value.',
  },
  {
    title: 'Advisory, independent of the sale',
    text: 'We advise and facilitate; we are not the seller of the properties we discuss, and regulated advice stays with qualified local professionals.',
  },
  {
    title: 'Partner coverage by market',
    text: 'Coverage in Türkiye, Dubai, the wider UAE and the United Kingdom, with local representatives who check details in-market. Greece is coming soon.',
  },
  {
    title: 'Clear next steps, in writing',
    text: 'Every shortlist ends with what is confirmed, what is still subject to confirmation, and the exact next step — costs and documents included.',
  },
];

/** H08 — six disciplines (services strip). */
export const disciplines = [
  'Property Advisory',
  'Acquisition & Sales Support',
  'Investment Assessment',
  'Property Management Coordination',
  'Residency & Relocation Coordination',
  'Business & Commercial Consultancy',
];

/** H09 — five-step buyer journey. */
export const buyerJourney = [
  {
    title: 'Tell us the brief',
    text: 'Destination, budget range, timeline and what the property needs to do for you — lifestyle, rental, or both.',
  },
  {
    title: 'Shortlist & confirm',
    text: 'Opportunities through partner coverage; prices and availability confirmed with the seller or developer.',
  },
  {
    title: 'View & verify',
    text: 'Viewings arranged in-market; documents, service charges and known issues checked and reported plainly.',
  },
  {
    title: 'Independent advice',
    text: 'Introductions to qualified local professionals for conveyancing, tax and immigration questions.',
  },
  {
    title: 'Complete & settle in',
    text: 'A documented roadmap to signature and handover, then aftercare introductions once you own.',
  },
];

/**
 * News rotator items — market-knowledge guides (H10). Titles/excerpts
 * are guidance topics, not fabricated dated news; `date` is null until
 * the CMS supplies verified publication dates.
 */
export interface InsightGuide {
  id: string;
  title: string;
  market: string;
  excerpt: string;
  image: string;
  date: string | null;
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1600&auto=format&fit=crop`;

export const insightGuides: InsightGuide[] = [
  {
    id: 'guide-turkiye-process',
    title: 'Buying in Türkiye — the process, step by step',
    market: 'Türkiye',
    excerpt: 'Title deed stages, buying steps for non-residents and the local professionals involved at each point.',
    image: img('photo-1524231757912-21f4fe3a7200'),
    date: null,
  },
  {
    id: 'guide-dubai-areas',
    title: 'Dubai areas compared: established vs new districts',
    market: 'Dubai',
    excerpt: 'Marina, Downtown, Creek Harbour and beyond — who each area suits, and what to confirm before reserving.',
    image: img('photo-1512453979798-5ea266f8880c'),
    date: null,
  },
  {
    id: 'guide-uae-beyond-dubai',
    title: 'Beyond Dubai: Abu Dhabi and the northern emirates',
    market: 'UAE',
    excerpt: 'Entry points, payment structures and established areas across the wider UAE, compared on evidence.',
    image: img('photo-1518684079-3c830dcef090'),
    date: null,
  },
  {
    id: 'guide-uk-leasehold',
    title: 'UK leasehold essentials for overseas buyers',
    market: 'United Kingdom',
    excerpt: 'Ground rent, service charges and lease length — the questions to ask before any viewing is arranged.',
    image: img('photo-1513635269975-59663e0ac1ad'),
    date: null,
  },
  {
    id: 'guide-offplan-checks',
    title: 'Off-plan, explained: payments, escrow and timelines',
    market: 'Türkiye · Dubai · UAE',
    excerpt: 'How stage payments typically work, what escrow protects, and which dates are promises vs estimates.',
    image: img('photo-1545324418-cc1a3fa10c00'),
    date: null,
  },
  {
    id: 'guide-greece-register',
    title: 'Greece coverage: register interest',
    market: 'Greece — coming soon',
    excerpt: 'Our Greece advisory coverage is being established. Register interest and we will share details when cities are cleared for publication.',
    image: img('photo-1613395877344-13d4a8e0d49e'),
    date: null,
  },
];

/** Verified statistics contract — intentionally empty (none supplied). */
export interface StatContract {
  id: string;
  value: number;
  label: string;
  sourceStatus: 'placeholder' | 'verified';
}
export const stats: StatContract[] = [];
