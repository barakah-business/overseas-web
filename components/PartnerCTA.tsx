'use client';

import { ArrowUpRight } from 'lucide-react';
import { globalCopy } from '@/src/copy/global';
import { cn } from '@/lib/utils';

const VARIANT_CLASS = {
  glass: 'ax-btn-glass',
  dark: 'ax-btn-dark',
  brand: 'ax-btn-brand',
} as const;

/**
 * Shared partner CTA — "Become a Partner" from the global CTA labels.
 * Opens the enquiry modal; pass `subject` ('Brokers' | 'Partnerships')
 * to prefill the enquiry purpose.
 */
export default function PartnerCTA({
  subject,
  variant = 'glass',
  className,
}: {
  subject?: string;
  variant?: keyof typeof VARIANT_CLASS;
  className?: string;
}) {
  const label = globalCopy.ctaLabels[6] ?? 'Become a Partner';
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new CustomEvent('ax:open-inquiry', { detail: subject ? { subject } : undefined }))
      }
      className={cn('ax-btn', VARIANT_CLASS[variant], className)}
    >
      {label} <ArrowUpRight className="inline h-4 w-4" />
    </button>
  );
}
