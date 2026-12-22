/**
 * Client-safe search types + matcher. The index itself is built on the
 * server by `getSearchIndex()` in src/server/queries.ts (derived from
 * Markets + Properties + News + Pages — never hand-duplicated) and passed
 * to SearchOverlay as a prop.
 */
export interface SearchEntry {
  id: string;
  kind: 'Property' | 'Market' | 'Insight' | 'Page';
  title: string;
  subtitle: string;
  href: string;
  image?: string;
}

export function searchEntries(entries: SearchEntry[], query: string, limit = 8): SearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return entries
    .filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.kind.toLowerCase().includes(q),
    )
    .slice(0, limit);
}
