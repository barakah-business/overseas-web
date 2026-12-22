'use client';

import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Property-scoped enquiry CTA. Opens the enquiry modal prefilled with the
 * property (projectName) and its market (countryOfInterest — market id or
 * label, resolved by EnquiryModal against @/data/markets).
 */
export default function PropertyEnquiryCTA({
  projectName,
  market,
  label = 'Enquire Now',
  className,
}: {
  projectName: string;
  market: string;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent('ax:open-inquiry', { detail: { projectName, countryOfInterest: market } }),
        )
      }
      className={cn('ax-btn ax-btn-brand w-full', className)}
    >
      {label} <ArrowUpRight className="h-4 w-4" />
    </button>
  );
}
