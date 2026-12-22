import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

/**
 * Segment 404 for unknown article slugs (rendered by notFound()).
 */
export default function NewsNotFound() {
  return (
    <section className="bg-paper px-6 py-28 md:py-36">
      <div className="ax-container text-center">
        <p className="ax-eyebrow text-brand-blue-deep">ARTICLE NOT FOUND</p>
        <h1 className="ax-h1 mt-6 font-display font-light leading-[1.06] tracking-[-0.01em] text-ink">
          We Couldn’t Find That <em className="italic text-brand-teal">Article</em>
        </h1>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed text-ink-2">
          The article you’re looking for may have moved, or the link may be incorrect. Browse the
          latest insights instead.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/news" className="ax-btn ax-btn-brand">
            Browse News &amp; Insights <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
