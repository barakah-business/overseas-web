export interface NewsRecord {
  title: string;
  slug: string;
  date: string | null;
  excerpt: string;
  heroImage: string;
  readingTime: string;
  category: string;
  isPlaceholder: boolean;
  /** Article body paragraphs as supplied; omit until real copy exists (page falls back to excerpt). */
  body?: string[];
  /** Real author as supplied; omit until one is confirmed (page then attributes the Organization). */
  author?: { name: string; role?: string; bio?: string };
}

/**
 * News / insight records (placeholder seeds — no fabricated dates or facts).
 *
 * Filter taxonomy for /news, derived editorially from the supplied titles
 * and category strings above (records themselves carry no article-type or
 * destination-id fields): `articleTypes` are the four filter categories,
 * `articleTypeBySlug` classifies each seed record, and
 * `destinationIdsBySlug` maps records to market ids (the Dubai areas guide
 * is filed under category "UAE" in the seed data but is a Dubai article,
 * so it maps to Dubai only; the off-plan guide spans Türkiye · UAE).
 */
export const news: NewsRecord[] = [
  {
    title: 'Buying in Türkiye — the process, step by step',
    slug: 'guide-turkiye-process',
    date: null,
    excerpt: 'Title deed stages, buying steps for non-residents and the local professionals involved at each point.',
    heroImage: `https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?q=80&w=1600&auto=format&fit=crop`,
    readingTime: 'TBD',
    category: 'Türkiye',
    isPlaceholder: true,
  },
  {
    title: 'Dubai areas compared: established vs new districts',
    slug: 'guide-dubai-areas',
    date: null,
    excerpt: 'Marina, Downtown, Creek Harbour and beyond — who each area suits, and what to confirm before reserving.',
    heroImage: `https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1600&auto=format&fit=crop`,
    readingTime: 'TBD',
    category: 'UAE',
    isPlaceholder: true,
  },
  {
    title: 'Beyond Dubai: Abu Dhabi and the northern emirates',
    slug: 'guide-uae-beyond-dubai',
    date: null,
    excerpt: 'Entry points, payment structures and established areas across the wider UAE, compared on evidence.',
    heroImage: `https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1600&auto=format&fit=crop`,
    readingTime: 'TBD',
    category: 'UAE',
    isPlaceholder: true,
  },
  {
    title: 'UK leasehold essentials for overseas buyers',
    slug: 'guide-uk-leasehold',
    date: null,
    excerpt: 'Ground rent, service charges and lease length — the questions to ask before any viewing is arranged.',
    heroImage: `https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=1600&auto=format&fit=crop`,
    readingTime: 'TBD',
    category: 'United Kingdom',
    isPlaceholder: true,
  },
  {
    title: 'Off-plan, explained: payments, escrow and timelines',
    slug: 'guide-offplan-checks',
    date: null,
    excerpt: 'How stage payments typically work, what escrow protects, and which dates are promises vs estimates.',
    heroImage: `https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=1600&auto=format&fit=crop`,
    readingTime: 'TBD',
    category: 'Türkiye · UAE',
    isPlaceholder: true,
  },
  {
    title: 'Greece: island and mainland destinations',
    slug: 'guide-greece-register',
    date: null,
    excerpt: 'Island and mainland destinations discussed through partner coverage — cities and availability confirmed on enquiry.',
    heroImage: `https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?q=80&w=1600&auto=format&fit=crop`,
    readingTime: 'TBD',
    category: 'Greece',
    isPlaceholder: true,
  },
];

/** Article-type filter categories for /news (no record is a "Market update" yet). */
export const articleTypes = [
  'Market updates',
  'Buyer guides',
  'Destination articles',
  'Investment explainers',
] as const;
export type ArticleType = (typeof articleTypes)[number];

/** Editorial classification of each seed record, from its supplied title/category. */
export const articleTypeBySlug: Record<string, ArticleType> = {
  'guide-turkiye-process': 'Buyer guides',
  'guide-dubai-areas': 'Destination articles',
  'guide-uae-beyond-dubai': 'Destination articles',
  'guide-uk-leasehold': 'Buyer guides',
  'guide-offplan-checks': 'Investment explainers',
  'guide-greece-register': 'Destination articles',
};

/** Market ids (see @/data/markets) each record belongs to, for destination filtering. */
export const destinationIdsBySlug: Record<string, string[]> = {
  'guide-turkiye-process': ['turkiye'],
  'guide-dubai-areas': ['dubai'],
  'guide-uae-beyond-dubai': ['uae'],
  'guide-uk-leasehold': ['united-kingdom'],
  'guide-offplan-checks': ['turkiye', 'uae'],
  'guide-greece-register': ['greece'],
};
