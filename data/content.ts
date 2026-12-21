/**
 * Data contracts for the lower homepage sections (Phase 2).
 * No statistics or news records are seeded yet — nothing is invented.
 * Phase 2 sections (About, Expertise, News, Process, FAQ…) should
 * consume these types and initially render their empty states.
 */

export interface NewsItemContract {
  id: string;
  title: string;
  excerpt?: string;
  publishedAt: string | null;
  marketId?: string;
  image?: string;
  /** 'placeholder' until supplied by the CMS; never fabricate articles. */
  sourceStatus: 'placeholder' | 'published';
}

/** Intentionally empty until verified news content is supplied. */
export const newsItems: NewsItemContract[] = [];

export interface StatContract {
  id: string;
  value: number;
  label: string;
  /** 'placeholder' until a verified figure is supplied; do not seed numbers. */
  sourceStatus: 'placeholder' | 'verified';
}

/** No verified statistics exist yet — Phase 2 stats sections must render empty. */
export const stats: StatContract[] = [];
