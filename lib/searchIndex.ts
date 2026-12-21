import { markets } from '@/data/markets';
import { properties } from '@/data/properties';

export interface SearchEntry {
  id: string;
  kind: 'Property' | 'Market' | 'Page';
  title: string;
  subtitle: string;
  href: string;
  image?: string;
}

const PAGES: Array<Omit<SearchEntry, 'id'>> = [
  { kind: 'Page', title: 'Featured Property Opportunities', subtitle: 'Selected for your consideration', href: '#properties' },
  { kind: 'Page', title: 'Destinations', subtitle: 'Türkiye · Dubai · UAE · United Kingdom · Greece (coming soon)', href: '#destinations' },
  { kind: 'Page', title: 'About Us', subtitle: 'International Property & Business Advisory', href: '#about' },
  { kind: 'Page', title: 'Our Expertise', subtitle: 'How we help buyers across borders', href: '#expertise' },
  { kind: 'Page', title: 'Partnerships', subtitle: 'Become a Partner', href: '#partnerships' },
  { kind: 'Page', title: 'News & Insights', subtitle: 'Guides and market notes', href: '#news' },
  { kind: 'Page', title: 'Careers', subtitle: 'Join the advisory team', href: '#careers' },
];

/**
 * Search index generated from the same typed data that renders the
 * mega-menu, destination index and property rail — one source of truth.
 * Greece appears as a market with a "Coming soon" label and no cities.
 */
export const searchIndex: SearchEntry[] = [
  ...properties.map<SearchEntry>((p) => ({
    id: `property-${p.id}`,
    kind: 'Property',
    title: p.name,
    subtitle: `${p.city}, ${p.country} · ${p.status}`,
    href: '#properties',
    image: p.images[0],
  })),
  ...markets.map<SearchEntry>((m) => {
    const available = m.status === 'available';
    return {
      id: `market-${m.id}`,
      kind: 'Market',
      title: available ? m.label : `${m.label} — Coming soon`,
      subtitle: available ? m.cities.join(' · ') : 'Coming soon — register interest with an advisor',
      href: '#destinations',
      image: m.heroImage,
    };
  }),
  ...PAGES.map<SearchEntry>((p, i) => ({ ...p, id: `page-${i}` })),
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
