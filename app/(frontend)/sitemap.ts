import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { getMarkets, getProperties, getNews } from '@/src/server/queries';

/**
 * /sitemap.xml — generated from the same server queries that render the
 * pages (no hand-duplicated URL list). Base URL comes from
 * siteConfig.seo.url — set it to the real production domain before launch.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.seo.url.replace(/\/$/, '');
  const [markets, properties, news] = await Promise.all([
    getMarkets(),
    getProperties(),
    getNews(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/properties`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/destinations`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/news`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/expertise`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/partnerships`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/careers`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/privacy-policy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/disclaimer`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/cookie-policy`, changeFrequency: 'yearly', priority: 0.3 },
  ];

  return [
    ...staticRoutes,
    ...markets.map((m) => ({
      url: `${base}/destinations/${m.slug}`,
      changeFrequency: 'weekly' as const,
      priority: m.status === 'coming-soon' ? 0.4 : 0.8,
    })),
    ...properties.map((p) => ({
      url: `${base}/properties/${p.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...news.map((n) => ({
      url: `${base}/news/${n.slug}`,
      ...(n.date ? { lastModified: new Date(n.date) } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
