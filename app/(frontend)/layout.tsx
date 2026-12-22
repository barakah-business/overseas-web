import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Vazirmatn } from 'next/font/google';
import './globals.css';
import '@/styles/components.css';
import SmoothScrollProvider from '@/components/SmoothScrollProvider';
import RevealProvider from '@/components/RevealProvider';
import Preloader from '@/components/Preloader';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import EnquiryModal from '@/components/EnquiryModal';
import BackToTop from '@/components/BackToTop';
import SeasonalLayer from '@/components/SeasonalLayer';
import { siteConfig } from '@/config/site';
import { getMarkets, getProperties, getSearchIndex, getGlobalSettings } from '@/src/server/queries';

/**
 * Display serif (IvyMode-style alternative: Cormorant Garamond, w400,
 * tight tracking) + Vazirmatn-style humanist sans that also covers Arabic.
 * `fallback` + size-adjust metrics prevent layout shift before fonts load.
 */
const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-display-next',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
  adjustFontFallback: true,
});

const sans = Vazirmatn({
  subsets: ['latin', 'arabic'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans-next',
  display: 'swap',
  fallback: ['Arial', 'sans-serif'],
  adjustFontFallback: true,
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
    images: [{ url: siteConfig.logo.dark, width: 1200, height: 405, alt: siteConfig.brand.fullName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
    images: [siteConfig.logo.dark],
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
      className={`${display.variable} ${sans.variable}${preloaderEnabled ? '' : ' no-preloader'}`}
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
            <BackToTop />
            <SeasonalLayer enabled={settings.features.seasonalLayer} />
          </RevealProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
