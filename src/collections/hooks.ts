import { revalidatePath, revalidateTag } from 'next/cache';
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';

/**
 * Self-hosted Next.js revalidation (no Vercel ISR). Single Next container
 * assumed — see AGENTS.md ("Cache & revalidation") for the multi-replica caveat.
 * Paths are computed from the changed doc via a per-collection mapper.
 */
function pathsFor(slug: string, doc: Record<string, unknown>): string[] {
  const s = String(doc?.slug ?? '');
  switch (slug) {
    case 'markets':
      return ['/', '/destinations', `/destinations/${s}`].filter(Boolean);
    case 'properties':
      return ['/', '/properties', `/properties/${s}`, '/destinations'];
    case 'news':
      return ['/', '/news', `/news/${s}`];
    case 'pages': {
      const page = s === 'home' ? '/' : `/${s}`;
      return [page, '/'].filter((p, i, a) => a.indexOf(p) === i);
    }
    case 'cities':
      return ['/', '/destinations', '/properties'];
    case 'categories':
    case 'services':
    case 'journey-steps':
      return ['/', '/expertise', '/properties'];
    case 'resources':
      return ['/', '/properties', '/partnerships'];
    case 'settings':
      return ['/'];
    default:
      return [];
  }
}

function revalidate(slug: string, doc: Record<string, unknown>) {
  try {
    for (const p of pathsFor(slug, doc)) revalidatePath(p);
    revalidateTag(slug);
    revalidateTag('site');
  } catch {
    /* outside a request context (seed scripts) — nothing to revalidate */
  }
}

export const afterChangeRevalidate =
  (slug: string): CollectionAfterChangeHook =>
  ({ doc }) => {
    revalidate(slug, doc as Record<string, unknown>);
    return doc;
  };

export const afterDeleteRevalidate =
  (slug: string): CollectionAfterDeleteHook =>
  ({ doc }) => {
    revalidate(slug, doc as Record<string, unknown>);
    return doc;
  };
