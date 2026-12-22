import { markets } from '@/data/markets';
import { properties } from '@/data/properties';
import { news } from '@/data/news';

export interface SearchEntry {
  id: string;
  kind: 'Property' | 'Market' | 'Insight' | 'Page';
  title: string;
  subtitle: string;
  href: string;
  image?: string;
}

const PAGES: Array<Omit<SearchEntry, 'id'>> = [
  { kind: 'Page', title: 'Featured Property Opportunities', subtitle: 'Selected for your consideration', href: '/properties' },
  { kind: 'Page', title: 'Destinations', subtitle: 'Türkiye · UAE · United Kingdom · Greece', href: '/destinations' },
  { kind: 'Page', title: 'About Us', subtitle: 'International Property & Business Advisory', href: '/about' },
  { kind: 'Page', title: 'Our Expertise', subtitle: 'How we help buyers across borders', href: '/expertise' },
  { kind: 'Page', title: 'Partnerships', subtitle: 'Become a Partner', href: '/partnerships' },
  { kind: 'Page', title: 'News & Insights', subtitle: 'Market knowledge for better property decisions', href: '/news' },
  { kind: 'Page', title: 'Careers', subtitle: 'Register interest with the advisory team', href: '/careers' },
];

/**
 * Search index generated from the same typed data that renders the
 * mega-menu, globe markers and property cards — one source of truth.
 * Greece has no published cities yet, so its subtitle says so plainly.
 */
export const searchIndex: SearchEntry[] = [
  ...properties.map<SearchEntry>((p) => ({
    id: `property-${p.id}`,
    kind: 'Property',
    title: p.title,
    subtitle: `${p.city}, ${p.country} · ${p.stage}`,
    href: `/properties/${p.slug}`,
    image: p.images[0],
  })),
  ...markets.map<SearchEntry>((m) => ({
    id: `market-${m.id}`,
    kind: 'Market',
    title: m.label,
    subtitle: m.cities.length ? m.cities.join(' · ') : 'Explore opportunities in Greece — confirmed on enquiry',
    href: `/destinations/${m.slug}`,
    image: m.heroImage,
  })),
  ...news.map<SearchEntry>((n) => ({
    id: `insight-${n.slug}`,
    kind: 'Insight',
    title: n.title,
    subtitle: n.category,
    href: `/news/${n.slug}`,
    image: n.heroImage,
  })),
  ...PAGES.map((p, i) => ({ ...p, id: `page-${i}` })),
];

export function searchEntries(query: string, limit = 8): SearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return searchIndex
    .filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.kind.toLowerCase().includes(q),
    )
    .slice(0, limit);
}
