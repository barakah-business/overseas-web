'use client';

import { cn } from '@/lib/utils';

/**
 * Reusable loading-state primitives (Phase 1 loading system):
 * CMS/listing skeleton cards, search skeletons, spinners.
 * Reserved aspect ratios prevent layout shift while media/CMS loads.
 */

export function PropertyCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-[14px] border border-[var(--line-soft)] bg-paper-2', className)} aria-hidden="true">
      <div className="ax-skeleton aspect-[4/5] w-full !rounded-none" />
      <div className="space-y-3 p-5">
        <div className="ax-skeleton h-3 w-1/3" />
        <div className="ax-skeleton h-6 w-4/5" />
        <div className="ax-skeleton h-3 w-2/3" />
        <div className="ax-skeleton h-3 w-1/2" />
        <div className="flex gap-2 pt-2">
          <div className="ax-skeleton h-9 w-28 !rounded-full" />
          <div className="ax-skeleton h-9 w-24 !rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function PropertyGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading property opportunities" aria-busy="true">
      <span className="sr-only">Loading property opportunities…</span>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: count }).map((_, i) => (
          <PropertyCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function SearchSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Searching" aria-busy="true" className="space-y-0">
      <span className="sr-only">Searching…</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-[var(--line-soft)] py-4" aria-hidden="true">
          <div className="ax-skeleton h-12 w-[72px] shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="ax-skeleton h-4 w-2/3" />
            <div className="ax-skeleton h-3 w-1/3" />
          </div>
          <div className="ax-skeleton h-5 w-16 !rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function Spinner({ dark = false, className }: { dark?: boolean; className?: string }) {
  return <span className={cn('ax-spinner inline-block', dark && 'ax-spinner-dark', className)} aria-hidden="true" />;
}
