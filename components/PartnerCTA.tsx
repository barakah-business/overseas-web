'use client';

import { ArrowUpRight } from 'lucide-react';
import { globalCopy } from '@/src/copy/global';

/**
 * Shared partner CTA — "Become a Partner" from the global CTA labels.
 * Opens the enquiry modal (partnership enquiry).
 */
export default function PartnerCTA() {
  const label = globalCopy.ctaLabels[6] ?? 'Become a Partner';
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))}
      className="ax-btn ax-btn-glass"
    >
      {label} <ArrowUpRight className="inline h-4 w-4" />
    </button>
  );
}
