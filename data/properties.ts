import type { PropertyStage } from '@/config/brand';

/**
 * Property opportunity records (CMS-ready contract).
 *
 * IMPORTANT: these are PLACEHOLDER records for layout development.
 * `sourceStatus: 'placeholder'` and `isPlaceholder: true` mark them as
 * not-yet-verified sample data — they must not be presented as live
 * inventory. Prices are never invented: `priceOnRequest` drives the UI
 * label "Price on request" until a verified price is supplied via CMS.
 */
export type SourceStatus = 'placeholder' | 'verified' | 'pending-verification';

export interface PropertyOpportunity {
  id: string;
  name: string;
  marketId: string;
  city: string;
  country: string;
  propertyType: string;
  unitTypes: string;
  status: PropertyStage;
  /** Always true until CMS supplies a verified numeric price. */
  priceOnRequest: boolean;
  verifiedPriceLabel?: string;
  /** ISO date (YYYY-MM-DD) or null while verification is pending. */
  lastVerifiedAt: string | null;
  sourceStatus: SourceStatus;
  isPlaceholder: boolean;
  summary: string;
  images: [string, string];
  featured?: boolean;
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1400&auto=format&fit=crop`;

export const properties: PropertyOpportunity[] = [
  {
    id: 'placeholder-istanbul-bosphorus-residences',
    name: 'Istanbul Bosphorus-facing Residences',
    marketId: 'turkiye',
    city: 'Istanbul',
    country: 'Türkiye',
    propertyType: 'Residential building',
    unitTypes: '1–3 bedroom apartments',
    status: 'Off-Plan',
    priceOnRequest: true,
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
    isPlaceholder: true,
    summary: 'City residences discussed through partner coverage — unit mix and payment structures confirmed on enquiry.',
    images: [img('photo-1545324418-cc1a3fa10c00'), img('photo-1522708323590-d24dbb6b0267')],
    featured: true,
  },
  {
    id: 'placeholder-downtown-dubai-tower',
    name: 'Downtown Dubai Tower Residences',
    marketId: 'dubai',
    city: 'Downtown Dubai',
    country: 'United Arab Emirates',
    propertyType: 'High-rise apartments',
    unitTypes: '1–4 bedroom apartments',
    status: 'New Launches',
    priceOnRequest: true,
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
    isPlaceholder: true,
    summary: 'New-release tower opportunities near the Burj Khalifa district — availability confirmed with the relevant developer.',
    images: [img('photo-1512453979798-5ea266f8880c'), img('photo-1502672260266-1c1e5ee2ee9e')],
    featured: true,
  },
  {
    id: 'placeholder-dubai-marina-waterfront',
    name: 'Dubai Marina Waterfront Apartments',
    marketId: 'dubai',
    city: 'Dubai Marina',
    country: 'United Arab Emirates',
    propertyType: 'Waterfront apartments',
    unitTypes: '1–3 bedroom apartments',
    status: 'Resale',
    priceOnRequest: true,
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
    isPlaceholder: true,
    summary: 'Established marina buildings with promenade access — resale availability and service charges confirmed on enquiry.',
    images: [img('photo-1512917774080-9991f1c4c750'), img('photo-1600607687939-ce8a6c25118c')],
    featured: true,
  },
  {
    id: 'placeholder-antalya-coastal',
    name: 'Antalya Coastal Residences',
    marketId: 'turkiye',
    city: 'Antalya',
    country: 'Türkiye',
    propertyType: 'Coastal residences',
    unitTypes: '2–4 bedroom units',
    status: 'Ready to Move',
    priceOnRequest: true,
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
    isPlaceholder: true,
    summary: 'Ready-to-move coastal options suited to holiday-home and rental strategies — details confirmed locally.',
    images: [img('photo-1600596542815-ffad4c1539a9'), img('photo-1600566753086-00f18fb6b3ea')],
  },
  {
    id: 'placeholder-abu-dhabi-corridors',
    name: 'Abu Dhabi Capital District Apartments',
    marketId: 'uae',
    city: 'Abu Dhabi',
    country: 'United Arab Emirates',
    propertyType: 'Apartments',
    unitTypes: '1–3 bedroom apartments',
    status: 'Under Development',
    priceOnRequest: true,
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
    isPlaceholder: true,
    summary: 'Capital-district apartment opportunities beyond Dubai — payment plans confirmed with the seller or developer.',
    images: [img('photo-1486406146926-c627a92ad1ab'), img('photo-1497366216548-37526070297c')],
  },
  {
    id: 'placeholder-london-garden-square',
    name: 'London Garden Square Apartments',
    marketId: 'united-kingdom',
    city: 'London',
    country: 'United Kingdom',
    propertyType: 'Apartments',
    unitTypes: '1–3 bedroom apartments',
    status: 'Completed',
    priceOnRequest: true,
    lastVerifiedAt: null,
    sourceStatus: 'placeholder',
    isPlaceholder: true,
    summary: 'Completed London stock where leasehold terms, service charges and ground rent are checked before any viewing is arranged.',
    images: [img('photo-1522708323590-d24dbb6b0267'), img('photo-1560448204-e02f11c3d0e2')],
  },
];

export const featuredProperties = properties.filter((p) => p.featured);
export const propertiesByMarket = (marketId: string) =>
  properties.filter((p) => p.marketId === marketId);
