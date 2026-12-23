import type { PropertyOpportunity } from '@/lib/siteTypes';
import type { ChatAnswers, ChatPropertyCard } from './types';

/**
 * Property matching over active properties only (callers pass the already
 * filtered list from src/server/queries.ts getProperties()).
 *
 * Honest-data rules:
 * - Budget is a *soft* signal: most properties are price-on-request and have
 *   no verified price to compare. They are ranked, never excluded, for budget.
 * - Bedrooms exist only inside free-text unitMix ("1–3 bedroom apartments").
 *   Parsed when possible; unparseable = neutral.
 * - "Exact" matches must satisfy country + chosen city (unless "anywhere")
 *   + property type. Anything else is offered as "closest options".
 */

export function parseBedrooms(unitMix: string): { min: number; max: number } | null {
  const m = unitMix.toLowerCase().match(/(\d+)\s*(?:–|-|to)\s*(\d+)\s*bedroom/);
  if (m) return { min: Number(m[1]), max: Number(m[2]) };
  const m2 = unitMix.toLowerCase().match(/(\d+)\s*\+?\s*bedroom/);
  if (m2) {
    const n = Number(m2[1]);
    return { min: n, max: /\d+\s*\+/.test(unitMix) ? 99 : n };
  }
  if (/studio/i.test(unitMix)) return { min: 0, max: 1 };
  return null;
}

export const BUDGET_BANDS: { id: string; label: string; min?: number; max?: number }[] = [
  { id: 'under-250k', label: 'Under 250k', max: 250_000 },
  { id: '250-500k', label: '250k – 500k', min: 250_000, max: 500_000 },
  { id: '500k-1m', label: '500k – 1M', min: 500_000, max: 1_000_000 },
  { id: '1m-plus', label: '1M+', min: 1_000_000 },
  { id: 'flexible', label: 'Flexible / on request' },
];

function budgetScore(p: PropertyOpportunity, budgetId?: string): number {
  if (!budgetId || budgetId === 'flexible') return 0;
  const band = BUDGET_BANDS.find((b) => b.id === budgetId);
  if (!band || p.priceFrom == null) return p.priceFrom == null ? 4 : 0; // unknown price: neutral-positive, never excluded
  const v = p.priceFrom;
  if (band.min != null && v < band.min) return 0;
  if (band.max != null && v > band.max) return 0;
  return 20;
}

function bedroomScore(p: PropertyOpportunity, bedrooms?: string): number {
  if (!bedrooms || bedrooms === 'flexible') return 0;
  const range = parseBedrooms(p.unitMix);
  if (!range) return 0;
  const want = bedrooms === '4plus' ? { min: 4, max: 99 } : { min: Number(bedrooms), max: Number(bedrooms) };
  return range.max >= want.min && range.min <= want.max ? 20 : -10;
}

export function scoreProperty(p: PropertyOpportunity, a: ChatAnswers): number {
  let s = 0;
  if (a.city && a.city !== 'anywhere' && p.city.toLowerCase().includes(a.city.toLowerCase().split(' ')[0])) s += 40;
  if (a.propertyType && p.propertyType === a.propertyType) s += 30;
  s += budgetScore(p, a.budgetId);
  s += bedroomScore(p, a.bedrooms);
  if (p.featured) s += 5;
  return s;
}

export interface MatchResult {
  exact: PropertyOpportunity[];
  closest: PropertyOpportunity[];
}

export function matchProperties(all: PropertyOpportunity[], a: ChatAnswers): MatchResult {
  const inCountry = all.filter((p) => p.marketId === a.countryId);
  const exact = inCountry.filter((p) => {
    if (a.city && a.city !== 'anywhere' && !p.city.toLowerCase().includes(a.city.toLowerCase().split(' ')[0])) return false;
    if (a.propertyType && p.propertyType !== a.propertyType) return false;
    return true;
  });
  const rank = (list: PropertyOpportunity[]) =>
    [...list].sort((x, y) => scoreProperty(y, a) - scoreProperty(x, a)).slice(0, 3);
  return { exact: rank(exact), closest: exact.length ? [] : rank(inCountry) };
}

export function toCard(p: PropertyOpportunity): ChatPropertyCard {
  return {
    id: p.id,
    title: p.title,
    city: p.city,
    country: p.country,
    image: p.images[0] ?? '',
    href: `/properties/${p.slug}`,
    priceLabel: p.priceFrom != null && p.currency ? `From ${p.currency} ${p.priceFrom.toLocaleString('en-GB')}` : 'Price on request',
    meta: [p.propertyType, p.stage, p.unitMix].filter(Boolean).join(' · '),
  };
}
