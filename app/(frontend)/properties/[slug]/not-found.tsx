import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

/**
 * Segment 404 for unknown property slugs (rendered by notFound()).
 * Helps the visitor back to the listing instead of dead-ending.
 */
export default function PropertyNotFound() {
  return (
    <section className="bg-paper px-6 py-28 md:py-36">
      <div className="ax-container text-center">
        <p className="ax-eyebrow text-brand-blue-deep">PROPERTY NOT FOUND</p>
        <h1 className="ax-h1 mt-6 font-display font-light leading-[1.06] tracking-[-0.01em] text-ink">
          We Couldn’t Find That <em className="italic text-brand-teal">Property</em>
        </h1>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed text-ink-2">
          The property you’re looking for may have been removed, or the link may be incorrect.
          Browse the current portfolio, or tell us which destination you’re considering and we’ll
          confirm what’s available.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/properties" className="ax-btn ax-btn-brand">
            Explore Properties <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
