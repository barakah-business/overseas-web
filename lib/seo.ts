/**
 * Shared social-preview (Open Graph / Twitter) defaults.
 * Page-level `openGraph` overrides the layout's, so every page must include
 * an image explicitly — dynamic pages use their own hero/property image,
 * static pages use this branded 1200×630 default (/og-default.jpg).
 * `url` is relative: it resolves against metadataBase (siteConfig.seo.url).
 */
export const DEFAULT_OG_IMAGE = {
  url: '/og-default.jpg',
  width: 1200,
  height: 630,
  alt: 'Overseas Property & Business Consultants',
} as const;

export const DEFAULT_TWITTER_IMAGES = ['/og-default.jpg'] as const;
