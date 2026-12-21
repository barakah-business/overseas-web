import { markets } from '@/data/markets';
import { news } from '@/data/content';
import { projects } from '@/data/projects';

export interface SearchEntry {
  id: string;
  kind: 'Project' | 'News' | 'Market' | 'Page';
  title: string;
  subtitle: string;
  href: string;
  image?: string;
}

/**
 * Search index generated from the same typed data that renders the
 * cards, menus, globe markers and tabs — one source of truth.
 */
export const searchIndex: SearchEntry[] = [
  ...projects.map<SearchEntry>((p) => ({
    id: `project-${p.id}`,
    kind: 'Project',
    title: p.name,
    subtitle: `${p.location} · ${p.status}`,
    href: '#projects',
    image: p.image,
  })),
  ...news.map<SearchEntry>((n) => ({
    id: `news-${n.id}`,
    kind: 'News',
    title: n.headline,
    subtitle: `${n.date} · ${n.tag}`,
    href: '#news',
    image: n.image,
  })),
  ...markets.map<SearchEntry>((m) => ({
    id: `market-${m.slug}`,
    kind: 'Market',
    title: `${m.name} projects`,
    subtitle: `${m.projectCount} developments`,
    href: '#projects',
    image: m.image,
  })),
  { id: 'page-about', kind: 'Page', title: 'About AURELIA — At a Glance', subtitle: 'Since 2008', href: '#about' },
  { id: 'page-expertise', kind: 'Page', title: 'One Vision, Diverse Developments', subtitle: 'Our expertise', href: '#expertise' },
  { id: 'page-invest', kind: 'Page', title: 'Invest With Us', subtitle: 'Guides & advisor', href: '#invest' },
  { id: 'page-contact', kind: 'Page', title: 'Start a Conversation', subtitle: 'Get in touch', href: '#contact' },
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
