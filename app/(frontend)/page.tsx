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
import { getMarkets, getProperties, getCategories, getServices, getJourneySteps, getNews, getResources, getGlobalSettings, getTourMarkets, getGlobeMarkets } from '@/src/server/queries';
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';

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
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Overseas Property Investment | Türkiye and the UAE & UK',
    description:
      'Explore selected overseas property opportunities in Türkiye, the UAE, the UK and Greece. Get international property guidance, project information and purchase support.',
    images: [...DEFAULT_TWITTER_IMAGES],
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
export default async function HomePage() {
  const [markets, properties, categories, disciplines, steps, news, resources, settings, tourMarkets, globeMarkets] = await Promise.all([
    getMarkets(), getProperties(), getCategories(), getServices(), getJourneySteps(), getNews(), getResources(), getGlobalSettings(), getTourMarkets(), getGlobeMarkets(),
  ]);
  const featuredProperties = properties.filter((p) => p.featured);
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
      <Hero markets={markets} featuredProperties={featuredProperties} />
      <div className="relative z-[2]">
        <FeaturedOpportunities properties={properties} /> {/* H02 */}
        <MarketSelector markets={markets} /> {/* H03 */}
        <StatsGlance principles={settings.servicePrinciples} /> {/* H04 */}
        <SpaceGlobeTour tourMarkets={tourMarkets} globeMarkets={globeMarkets} properties={properties} /> {/* H05 */}
        <FootprintBento markets={markets} properties={properties} /> {/* H06 */}
        <AssetPanels categories={categories} properties={properties} /> {/* H07 */}
        <ExpertiseDisciplines disciplines={disciplines} /> {/* H08 */}
        <BuyerJourney steps={steps} /> {/* H09 */}
        <NewsRotator news={news} /> {/* H10 */}
        <InvestCTA resources={resources} /> {/* H11 */}
        {/* H12 Closing CTA is rendered by Footer */}
      </div>
    </>
  );
}
