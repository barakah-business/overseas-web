import type { PropertyStage } from '@/config/site';

export type PropertyCategory =
  | 'Residential'
  | 'Waterfront & Lifestyle'
  | 'Luxury'
  | 'Commercial'
  | 'Off-Plan & New Launches'
  | 'Rental Investment';

export type SourceStatus = 'placeholder' | 'verified' | 'pending-verification';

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
  unitTypes: string;
  unitMix?: string;
  areaRange?: string;
  summary: string;
  images: [string, string];
  sellerOrDeveloper?: string;
  /** ISO date (YYYY-MM-DD) an advisor last verified details, or null. */
  lastVerifiedAt: string | null;
  sourceStatus: SourceStatus;
  isPlaceholder: boolean;
  featured?: boolean;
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
    unitTypes: '1–3 bedroom apartments',
    summary: 'City residences discussed through partner coverage — unit mix and payment structures confirmed on enquiry.',
    images: [img('photo-1545324418-cc1a3fa10c00'), img('photo-1522708323590-d24dbb6b0267')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
    isPlaceholder: true,
    featured: true,
  },
  {
    id: 'placeholder-downtown-dubai-tower',
    slug: 'downtown-dubai-tower-residences',
    title: 'Downtown Dubai Tower Residences',
    marketId: 'dubai',
    city: 'Downtown Dubai',
    district: 'Downtown Dubai',
    country: 'United Arab Emirates',
    propertyType: 'Off-Plan & New Launches',
    stage: 'New Launches',
    unitTypes: '1–4 bedroom apartments',
    summary: 'New-release tower opportunities near the Burj Khalifa district — availability confirmed with the relevant developer.',
    images: [img('photo-1512453979798-5ea266f8880c'), img('photo-1502672260266-1c1e5ee2ee9e')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
    isPlaceholder: true,
    featured: true,
  },
  {
    id: 'placeholder-dubai-marina-waterfront',
    slug: 'dubai-marina-waterfront-apartments',
    title: 'Dubai Marina Waterfront Apartments',
    marketId: 'dubai',
    city: 'Dubai Marina',
    district: 'Dubai Marina',
    country: 'United Arab Emirates',
    propertyType: 'Waterfront & Lifestyle',
    stage: 'Resale',
    unitTypes: '1–3 bedroom apartments',
    summary: 'Established marina buildings with promenade access — resale availability and service charges confirmed on enquiry.',
    images: [img('photo-1512917774080-9991f1c4c750'), img('photo-1600607687939-ce8a6c25118c')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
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
    unitTypes: '2–4 bedroom units',
    summary: 'Ready-to-move coastal options suited to holiday-home and rental strategies — details confirmed locally.',
    images: [img('photo-1600596542815-ffad4c1539a9'), img('photo-1600566753086-00f18fb6b3ea')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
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
    unitTypes: '1–3 bedroom apartments',
    summary: 'Capital-district apartment opportunities beyond Dubai — payment plans confirmed with the seller or developer.',
    images: [img('photo-1486406146926-c627a92ad1ab'), img('photo-1497366216548-37526070297c')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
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
    unitTypes: '1–3 bedroom apartments',
    summary: 'Completed London stock where leasehold terms, service charges and ground rent are checked before any viewing is arranged.',
    images: [img('photo-1522708323590-d24dbb6b0267'), img('photo-1560448204-e02f11c3d0e2')],
    sellerOrDeveloper: 'To be confirmed',
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
    isPlaceholder: true,
  },
];

export const featuredProperties = properties.filter((p) => p.featured);
export const propertiesByMarket = (marketId: string) =>
  properties.filter((p) => p.marketId === marketId);
export const propertiesByCategory = (category: PropertyCategory) =>
  properties.filter((p) => p.propertyType === category);

export interface PropertyCategoryInfo {
  slug: PropertyCategory;
  index: string;
  title: PropertyCategory;
  description: string;
  image: string;
}

/** H07 categories — six expanding panels (copy written within guardrails). */
export const categories: PropertyCategoryInfo[] = [
  {
    slug: 'Residential',
    index: '01',
    title: 'Residential',
    description:
      'Apartments and houses for living, second homes and long-term holding — shortlisted by area, tenure and the checks that matter locally.',
    image: img('photo-1600596542815-ffad4c1539a9'),
  },
  {
    slug: 'Waterfront & Lifestyle',
    index: '02',
    title: 'Waterfront & Lifestyle',
    description:
      'Coastal and marina living across the Mediterranean, the Gulf and the English coast — with the practicalities (seasons, service charges, access) checked openly.',
    image: img('photo-1512917774080-9991f1c4c750'),
  },
  {
    slug: 'Luxury',
    index: '03',
    title: 'Luxury',
    description:
      'Lower-volume, higher-specification opportunities where specification, privacy and resale liquidity are assessed on evidence, not adjectives.',
    image: img('photo-1613490493576-7fde63acd811'),
  },
  {
    slug: 'Commercial',
    index: '04',
    title: 'Commercial',
    description:
      'Offices and commercial units discussed through partner coverage, with lease terms and title confirmed by local professionals before commitment.',
    image: img('photo-1486406146926-c627a92ad1ab'),
  },
  {
    slug: 'Off-Plan & New Launches',
    index: '05',
    title: 'Off-Plan & New Launches',
    description:
      'New-release and off-plan opportunities stage by stage — payment plans and completion dates always subject to confirmation with the developer.',
    image: img('photo-1545324418-cc1a3fa10c00'),
  },
  {
    slug: 'Rental Investment',
    index: '06',
    title: 'Rental Investment',
    description:
      'Holdings assessed on realistic occupancy, management arrangements and exit routes. Rental figures are discussed as scenarios, never promises.',
    image: img('photo-1560448204-e02f11c3d0e2'),
  },
];
