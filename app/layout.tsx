import type { Metadata, Viewport } from 'next';
import { Newsreader, Manrope, IBM_Plex_Sans_Arabic, Caveat } from 'next/font/google';
import './globals.css';
import '@/styles/components.css';
import SmoothScrollProvider from '@/components/SmoothScrollProvider';
import RevealProvider from '@/components/RevealProvider';
import Preloader from '@/components/Preloader';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import InquiryModal from '@/components/InquiryModal';
import BackToTop from '@/components/BackToTop';
import { brandConfig } from '@/config/brand';

/**
 * Fonts: Newsreader (display serif) · Manrope (body/UI) ·
 * IBM Plex Sans Arabic (AR locale). Fallbacks + size-adjust metrics
 * prevent layout shift before webfonts load.
 */
const display = Newsreader({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-display-next',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
  adjustFontFallback: true,
});

const sans = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans-next',
  display: 'swap',
  fallback: ['Arial', 'sans-serif'],
  adjustFontFallback: true,
});

/** Handwritten script for the logo lockup recreation (Logo.tsx). */
const script = Caveat({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-script-next',
  display: 'swap',
  fallback: ['cursive'],
});

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic-next',
  display: 'swap',
  fallback: ['Arial', 'sans-serif'],
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(brandConfig.seo.url),
  title: brandConfig.seo.title,
  description: brandConfig.seo.description,
  keywords: ['property investment', 'Türkiye', 'Istanbul', 'Dubai', 'UAE', 'United Kingdom', 'London'],
  alternates: {
    canonical: '/',
    languages: { en: '/', ar: '/ar' },
  },
  openGraph: {
    title: brandConfig.seo.title,
    description: brandConfig.seo.description,
    url: brandConfig.seo.url,
    siteName: brandConfig.publicName,
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['ar_QA'],
    images: [{ url: brandConfig.media.heroPoster, width: 1200, height: 630, alt: brandConfig.publicName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: brandConfig.seo.title,
    description: brandConfig.seo.description,
    images: [brandConfig.media.heroPoster],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: brandConfig.palette.themeColor,
  width: 'device-width',
  initialScale: 1,
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: brandConfig.publicName,
      url: brandConfig.seo.url,
      description: brandConfig.footerTagline,
      areaServed: ['Türkiye', 'United Arab Emirates', 'United Kingdom'],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${display.variable} ${sans.variable} ${arabic.variable} ${script.variable}${brandConfig.features.preloaderEnabled ? '' : ' no-preloader'}`}
    >
      <head>
        <noscript>
          <style>{`[data-preloader]{display:none!important} [data-reveal]{opacity:1!important;transform:none!important} .ax-hero-word,.ax-hero-fade{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[130] focus:bg-brand-teal focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <SmoothScrollProvider>
          <RevealProvider>
            <Preloader />
            <Header />
            <main id="main">{children}</main>
            <Footer />
            <InquiryModal />
            <BackToTop />
          </RevealProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
