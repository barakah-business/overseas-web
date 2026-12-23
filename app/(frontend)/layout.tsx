import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import '@/styles/components.css';
import SmoothScrollProvider from '@/components/SmoothScrollProvider';
import RevealProvider from '@/components/RevealProvider';
import Preloader from '@/components/Preloader';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import EnquiryModal from '@/components/EnquiryModal';
import LeadChat from '@/components/chat/LeadChat';
import BackToTop from '@/components/BackToTop';
import SeasonalLayer from '@/components/SeasonalLayer';
import { siteConfig } from '@/config/site';
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';
import { getMarkets, getProperties, getSearchIndex, getGlobalSettings } from '@/src/server/queries';

/**
 * Self-hosted fonts (next/font/local) — the build must never depend on
 * Google Fonts: next/font/google downloads at build time and its loader
 * crashes (Cannot read properties of null) when the container fetch
 * returns an unexpected response. Files in app/fonts (+ OFL licenses),
 * same families/weights/styles/variables as before. Cormorant Garamond
 * variable (300-600, normal+italic) and Vazirmatn variable (latin +
 * arabic subsets as separate faces) — identical rendering, zero network.
 */
const display = localFont({
  src: [
    { path: '../fonts/cormorant-garamond-latin-normal.woff2', weight: '300 600', style: 'normal' },
    { path: '../fonts/cormorant-garamond-latin-italic.woff2', weight: '300 600', style: 'italic' },
  ],
  variable: '--font-display-next',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
});

const sans = localFont({
  src: [{ path: '../fonts/vazirmatn-latin.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-sans-next',
  display: 'swap',
  fallback: ['Arial', 'sans-serif'],
});

/** Arabic subset face (font-family fallback chain picks it per-glyph). */
const sansArabic = localFont({
  src: [{ path: '../fonts/vazirmatn-arabic.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-sans-arabic',
  display: 'swap',
  fallback: ['Arial', 'sans-serif'],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.seo.url),
  title: siteConfig.seo.title,
  description: siteConfig.seo.description,
  keywords: ['property investment', 'Türkiye', 'Istanbul', 'Dubai', 'UAE', 'United Kingdom', 'London'],
  icons: { icon: '/favicon.png' },
  alternates: {
    canonical: '/',
    languages: { en: '/', ar: '/ar' },
  },
  openGraph: {
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
    url: siteConfig.seo.url,
    siteName: siteConfig.brand.fullName,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['ar_QA'],
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
    images: [...DEFAULT_TWITTER_IMAGES],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: siteConfig.tokens.themeColor,
  width: 'device-width',
  initialScale: 1,
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: siteConfig.brand.fullName,
      url: siteConfig.seo.url,
      description: siteConfig.brand.footerTagline,
      logo: siteConfig.logo.dark,
      areaServed: ['Türkiye', 'United Arab Emirates', 'United Kingdom'],
    },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [markets, properties, searchIndex, settings] = await Promise.all([getMarkets(), getProperties(), getSearchIndex(), getGlobalSettings()]);
  const preloaderEnabled = settings.features.preloaderEnabled;
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${display.variable} ${sans.variable} ${sansArabic.variable}${preloaderEnabled ? '' : ' no-preloader'}`}
    >
      <head>
        {/* No-JS / reduced setups must never be trapped behind the preloader. */}
        <noscript>
          <style>{`[data-preloader]{display:none!important} [data-reveal]{opacity:1!important;transform:none!important} .ax-hero-word,.ax-hero-fade{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[130] focus:inline-flex focus:min-h-[44px] focus:items-center focus:bg-brand-teal focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <SmoothScrollProvider>
          <RevealProvider>
            <Preloader />
            <Header markets={markets} properties={properties} searchIndex={searchIndex} />
            <main id="main">{children}</main>
            <Footer markets={markets} />
            <EnquiryModal markets={markets} />
            <LeadChat />
            <BackToTop />
            <SeasonalLayer enabled={settings.features.seasonalLayer} />
          </RevealProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
