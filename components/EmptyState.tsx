type EmptyStateProps = {
  title: string;
  description?: string;
  cta?: React.ReactNode;
};

/**
 * Shared empty state — shown when a list/search/filter has no results.
 */
export default function EmptyState({ title, description, cta }: EmptyStateProps) {
  return (
    <div className="border-[var(--line)] px-6 py-14 text-center">
      <p className="font-display text-2xl font-light text-ink">{title}</p>
      {description ? <p className="mt-2 text-sm leading-relaxed text-ink-2">{description}</p> : null}
      {cta ? <div className="mt-6">{cta}</div> : null}
    </div>
  );
}
