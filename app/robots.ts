import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

/**
 * /robots.txt — production hosts are crawlable; anything else
 * (non-production NODE_ENV, localhost, or the placeholder example domain
 * in siteConfig.seo.url) is fully disallowed so staging/preview copies
 * stay out of search indexes.
 */
export default function robots(): MetadataRoute.Robots {
  const base = siteConfig.seo.url.replace(/\/$/, '');
  let host = '';
  try {
    host = new URL(base).hostname;
  } catch {
    host = '';
  }
  const isProduction =
    process.env.NODE_ENV === 'production' &&
    host !== '' &&
    !host.includes('example') &&
    host !== 'localhost' &&
    host !== '127.0.0.1';

  if (!isProduction) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${base}/sitemap.xml`,
  };
}
