import Hero from '@/components/Hero';
import FeaturedProperties from '@/components/FeaturedProperties';
import AboutSection from '@/components/AboutSection';
import ExpertiseSection from '@/components/ExpertiseSection';
import DestinationsSection from '@/components/DestinationsSection';
import HowItWorks from '@/components/HowItWorks';
import InsightsSection from '@/components/InsightsSection';
import FaqSection from '@/components/FaqSection';
import PartnershipCta from '@/components/PartnershipCta';

/**
 * Overseas Property & Business Consultants — home.
 * Phase 1: editorial hero + destination index, featured rail.
 * Phase 2: about, expertise, destinations detail, process, insights
 * (honest in-preparation state from the typed contract), FAQ and the
 * partnerships/careers CTA. Footer lives in the layout shell.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProperties />
      <AboutSection />
      <ExpertiseSection />
      <DestinationsSection />
      <HowItWorks />
      <InsightsSection />
      <FaqSection />
      <PartnershipCta />
    </>
  );
}
