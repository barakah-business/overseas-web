import Hero from '@/components/Hero';
import FeaturedProperties from '@/components/FeaturedProperties';

/**
 * Overseas Property & Business Consultants — home (Phase 1).
 * Shell only: editorial hero + destination index, then Featured
 * Property Opportunities. Lower homepage sections (About, Expertise,
 * globe/process, news, FAQ…) arrive in Phase 2 on confirmation —
 * their typed contracts live in data/content.ts.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProperties />
    </>
  );
}
