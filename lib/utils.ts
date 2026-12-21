export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export function pad(n: number, len = 2) {
  return String(n).padStart(len, '0');
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function isFinePointer() {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
}

type LenisLike = {
  scrollTo: (target: number | string | HTMLElement, opts?: object) => void;
  stop: () => void;
  start: () => void;
};

export function getLenis(): LenisLike | null {
  if (typeof window === 'undefined') return null;
  return (window as unknown as { __axLenis?: LenisLike }).__axLenis ?? null;
}

/** Smooth-scroll to a target (Lenis when active, native otherwise). */
export function scrollToTarget(target: string | number) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target as never, { offset: target === 0 ? 0 : -72, duration: 1.4 });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' });
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
}

export function formatStat(value: number, decimals = 0, group = false) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    ...(group ? {} : { useGrouping: false }),
  });
}

/**
 * Marks the preloader as finished. The hero/reveal engine wait for the
 * `preloader-done` event; this flag also covers components that mount
 * after the event already fired.
 */
export function preloaderIsDone() {
  return typeof window !== 'undefined' && Boolean((window as unknown as { __axPreloaderDone?: boolean }).__axPreloaderDone);
}

export function markPreloaderDone() {
  (window as unknown as { __axPreloaderDone?: boolean }).__axPreloaderDone = true;
  window.dispatchEvent(new CustomEvent('preloader-done'));
}
