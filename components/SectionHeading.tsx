type SectionHeadingProps = {
  /** Small uppercase eyebrow above the title. */
  eyebrow: string;
  /** Heading content (string or JSX). */
  title: React.ReactNode;
  /** Optional supporting line under the title. */
  intro?: string;
};

/**
 * Shared section heading — eyebrow + title + optional intro.
 * Used by data-driven sections (categories, journey, resources, …).
 */
export default function SectionHeading({ eyebrow, title, intro }: SectionHeadingProps) {
  return (
    <div className="max-w-2xl">
      <p className="ax-eyebrow text-brand-blue-deep">{eyebrow}</p>
      <h2 className="ax-h2 mt-5 font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">{title}</h2>
      {intro ? <p className="mt-5 leading-relaxed text-ink-2">{intro}</p> : null}
    </div>
  );
}
