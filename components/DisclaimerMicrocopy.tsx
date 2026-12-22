import { globalCopy } from '@/src/copy/global';

/**
 * Shared microcopy disclaimer — renders the global disclaimer text
 * from the shared copy constants.
 */
export default function DisclaimerMicrocopy() {
  return (
    <p className="text-xs leading-relaxed text-ink-2">{globalCopy.globalDisclaimer}</p>
  );
}
