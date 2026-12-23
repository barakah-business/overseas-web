import type { PropertyStage } from '@/config/site';

export type PropertyCategory =
  | 'Residential'
  | 'Waterfront & Lifestyle'
  | 'Luxury'
  | 'Commercial'
  | 'Off-Plan & New Launches'
  | 'Rental Investment';

export type PropertySourceStatus = 'verified' | 'subject-to-confirmation';

/**
 * Property opportunity model (CMS-ready contract).
 * Seed records are PLACEHOLDERS for layout development
 * (`isPlaceholder: true`, `sourceStatus: 'placeholder'`) and must not
 * be presented as verified live inventory. Prices are never invented:
 * `priceOnRequest` drives "Price on request" until a verified price
 * (`priceFrom` + `currency`) is supplied through the CMS.
 */
export interface PropertyOpportunity {
  id: string;
  slug: string;
  title: string;
  marketId: string;
  city: string;
  district?: string;
  country: string;
  propertyType: PropertyCategory;
  stage: PropertyStage;
  priceFrom?: number;
  currency?: string;
  unitMix: string;
  areaRange: string;
  summary: string;
  images: [string, string];
  sellerOrDeveloper?: string;
  /** ISO date (YYYY-MM-DD) an advisor last verified details, or null. */
  lastVerifiedAt: string | null;
  sourceStatus: PropertySourceStatus;
  isPlaceholder: boolean;
  featured?: boolean;
  /** Linked City record id (Countries & Cities admin), when migrated/seeded. */
  cityId?: string;
  /** False when deactivated in admin (hidden publicly). Defaults to active. */
  isActive?: boolean;
  /** Set when soft-deleted in admin (hidden publicly, restorable). */
  deletedAt?: string | null;
  /** Internal: whether the linked city is active. */
  cityIsActive?: boolean;
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1400&auto=format&fit=crop`;

export const properties: PropertyOpportunity[] = [
  {
    id: 'placeholder-istanbul-bosphorus-residences',
    slug: 'istanbul-bosphorus-facing-residences',
    title: 'Istanbul Bosphorus-facing Residences',
    marketId: 'turkiye',
    city: 'Istanbul',
    district: 'Bosphorus waterfront',
    country: 'Türkiye',
    propertyType: 'Residential',
    stage: 'Off-Plan',
    unitMix: '1–3 bedroom apartments',
    areaRange: 'To be confirmed',
    summary: 'City residences discussed through partner coverage — unit mix and payment structures confirmed on enquiry.',
    images: [img('photo-1545324418-cc1a3fa10c00'), img('photo-1522708323590-d24dbb6b0267')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'subject-to-confirmation',
    isPlaceholder: true,
    featured: true,
  },
  {
    id: 'placeholder-downtown-dubai-tower',
    slug: 'downtown-dubai-tower-residences',
    title: 'Downtown Dubai Tower Residences',
    marketId: 'uae',
    city: 'Downtown Dubai',
    district: 'Downtown Dubai',
    country: 'United Arab Emirates',
    propertyType: 'Off-Plan & New Launches',
    stage: 'New Launches',
    unitMix: '1–4 bedroom apartments',
    areaRange: 'To be confirmed',
    summary: 'New-release tower opportunities near the Burj Khalifa district — availability confirmed with the relevant developer.',
    images: [img('photo-1512453979798-5ea266f8880c'), img('photo-1518684079-3c830dcef090')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'subject-to-confirmation',
    isPlaceholder: true,
    featured: true,
  },
  {
    id: 'placeholder-dubai-marina-waterfront',
    slug: 'dubai-marina-waterfront-apartments',
    title: 'Dubai Marina Waterfront Apartments',
    marketId: 'uae',
    city: 'Dubai Marina',
    district: 'Dubai Marina',
    country: 'United Arab Emirates',
    propertyType: 'Waterfront & Lifestyle',
    stage: 'Resale',
    unitMix: '1–3 bedroom apartments',
    areaRange: 'To be confirmed',
    summary: 'Established marina buildings with promenade access — resale availability and service charges confirmed on enquiry.',
    images: [img('photo-1512917774080-9991f1c4c750'), img('photo-1600607687939-ce8a6c25118c')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'subject-to-confirmation',
    isPlaceholder: true,
    featured: true,
  },
  {
    id: 'placeholder-antalya-coastal',
    slug: 'antalya-coastal-residences',
    title: 'Antalya Coastal Residences',
    marketId: 'turkiye',
    city: 'Antalya',
    district: 'Mediterranean coast',
    country: 'Türkiye',
    propertyType: 'Waterfront & Lifestyle',
    stage: 'Ready to Move',
    unitMix: '2–4 bedroom units',
    areaRange: 'To be confirmed',
    summary: 'Ready-to-move coastal options suited to holiday-home and rental strategies — details confirmed locally.',
    images: [img('photo-1600596542815-ffad4c1539a9'), img('photo-1600566753086-00f18fb6b3ea')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'subject-to-confirmation',
    isPlaceholder: true,
  },
  {
    id: 'placeholder-abu-dhabi-apartments',
    slug: 'abu-dhabi-capital-district-apartments',
    title: 'Abu Dhabi Capital District Apartments',
    marketId: 'uae',
    city: 'Abu Dhabi',
    district: 'Capital district',
    country: 'United Arab Emirates',
    propertyType: 'Residential',
    stage: 'Under Development',
    unitMix: '1–3 bedroom apartments',
    areaRange: 'To be confirmed',
    summary: 'Capital-district apartment opportunities beyond Dubai — payment plans confirmed with the seller or developer.',
    images: [img('photo-1486406146926-c627a92ad1ab'), img('photo-1497366216548-37526070297c')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'subject-to-confirmation',
    isPlaceholder: true,
  },
  {
    id: 'placeholder-london-garden-square',
    slug: 'london-garden-square-apartments',
    title: 'London Garden Square Apartments',
    marketId: 'united-kingdom',
    city: 'London',
    district: 'Garden square',
    country: 'United Kingdom',
    propertyType: 'Luxury',
    stage: 'Completed',
    unitMix: '1–3 bedroom apartments',
    areaRange: 'To be confirmed',
    summary: 'Completed London stock where leasehold terms, service charges and ground rent are checked before any viewing is arranged.',
    images: [img('photo-1522708323590-d24dbb6b0267'), img('photo-1560448204-e02f11c3d0e2')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'subject-to-confirmation',
    isPlaceholder: true,
  },
];

export const featuredProperties = properties.filter((p) => p.featured);
export const propertiesByMarket = (marketId: string) =>
  properties.filter((p) => p.marketId === marketId);
export const propertiesByCategory = (category: PropertyCategory) =>
  properties.filter((p) => p.propertyType === category);
