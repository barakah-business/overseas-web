import type { Metadata } from 'next';
import Hero from '@/components/Hero';
import FeaturedOpportunities from '@/components/FeaturedOpportunities';
import MarketSelector from '@/components/MarketSelector';
import StatsGlance from '@/components/StatsGlance';
import SpaceGlobeTour from '@/components/SpaceGlobeTour';
import FootprintBento from '@/components/FootprintBento';
import AssetPanels from '@/components/AssetPanels';
import ExpertiseDisciplines from '@/components/ExpertiseDisciplines';
import BuyerJourney from '@/components/BuyerJourney';
import NewsRotator from '@/components/NewsRotator';
import InvestCTA from '@/components/InvestCTA';

export const metadata: Metadata = {
  title: 'Overseas Property Investment | Türkiye and the UAE & UK',
  description:
    'Explore selected overseas property opportunities in Türkiye, the UAE, the UK and Greece. Get international property guidance, project information and purchase support.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Overseas Property Investment | Türkiye and the UAE & UK',
    description:
      'Explore selected overseas property opportunities in Türkiye, the UAE, the UK and Greece. Get international property guidance, project information and purchase support.',
    url: '/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Overseas Property Investment | Türkiye and the UAE & UK',
    description:
      'Explore selected overseas property opportunities in Türkiye, the UAE, the UK and Greece. Get international property guidance, project information and purchase support.',
  },
};

/**
 * Overseas Property & Business Consultants — HOME (PAGE 01).
 * Section order follows the content document:
 * H01 Hero, H02 Featured Property Opportunities, H03 Destination / market selector,
 * H04 Company at a glance / statistics, H05 Regional presence / destination panels,
 * H06 Global portfolio / property listing grid, H07 Property expertise categories,
 * H08 Our expertise / service disciplines, H09 Buyer journey / process,
 * H10 Latest news & insights, H11 Investor resources / downloadable guides,
 * H12 Closing CTA (footer).
 */
export default function HomePage() {
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Overseas Property & Business Consultants',
    url: 'https://overseasproperty.example',
    logo: 'https://overseasproperty.example/logo-light.png',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <Hero />
      <div className="relative z-[2]">
        <FeaturedOpportunities /> {/* H02 */}
        <MarketSelector /> {/* H03 */}
        <StatsGlance /> {/* H04 */}
        <SpaceGlobeTour /> {/* H05 */}
        <FootprintBento /> {/* H06 */}
        <AssetPanels /> {/* H07 */}
        <ExpertiseDisciplines /> {/* H08 */}
        <BuyerJourney /> {/* H09 */}
        <NewsRotator /> {/* H10 */}
        <InvestCTA /> {/* H11 */}
        {/* H12 Closing CTA is rendered by Footer */}
      </div>
    </>
  );
}
