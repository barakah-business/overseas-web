import Hero from '@/components/Hero';
import StatsGlance from '@/components/StatsGlance';
import SpaceGlobeTour from '@/components/SpaceGlobeTour';
import FootprintBento from '@/components/FootprintBento';
import AssetPanels from '@/components/AssetPanels';
import NewsRotator from '@/components/NewsRotator';
import InvestCTA from '@/components/InvestCTA';

/**
 * Overseas Property & Business Consultants — home (reskin; layout unchanged).
 * Hero is sticky; everything after it lives in a raised surface that
 * slides over the hero as you scroll (brief §5).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="relative z-[2]">
        <StatsGlance />
        <SpaceGlobeTour />
        <FootprintBento />
        <AssetPanels />
        <NewsRotator />
        <InvestCTA />
      </div>
    </>
  );
}
