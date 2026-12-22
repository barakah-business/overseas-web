'use client';

import { ArrowUpRight } from 'lucide-react';
import { globalCopy } from '@/src/copy/global';

/**
 * Shared advisor CTA — "Speak to an Advisor" from the global CTA labels.
 * Opens the enquiry modal via the `ax:open-inquiry` event.
 */
export default function AdvisorCTA() {
  const label = globalCopy.ctaLabels[2] ?? 'Speak to an Advisor';
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent('ax:open-inquiry'))}
      className="ax-btn ax-btn-brand"
    >
      {label} <ArrowUpRight className="inline h-4 w-4" />
    </button>
  );
}
