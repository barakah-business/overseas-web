type LoadingStateProps = {
  /** Skeleton shape: cards (property cards), list (rows) or text (paragraphs). */
  variant: 'cards' | 'list' | 'text';
};

/**
 * Shared loading state — skeleton placeholders, no spinner dependency.
 */
export default function LoadingState({ variant }: LoadingStateProps) {
  if (variant === 'list') {
    return (
      <div className="space-y-3" aria-busy="true" aria-live="polite">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-[12px] bg-[var(--card)]" />
        ))}
      </div>
    );
  }
  if (variant === 'text') {
    return (
      <div className="space-y-2" aria-busy="true" aria-live="polite">
        <div className="h-4 w-2/3 animate-pulse rounded bg-[var(--card)]" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--card)]" />
      </div>
    );
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-live="polite">
      {[0, 1, 2].map((i) => (
        <div key={i} className="overflow-hidden rounded-[16px] bg-[var(--card)]">
          <div className="aspect-[4/3] animate-pulse bg-[var(--paper)]" />
          <div className="space-y-2 p-5">
            <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--paper)]" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-[var(--paper)]" />
          </div>
        </div>
      ))}
    </div>
  );
}
