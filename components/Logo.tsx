import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

/** Stylised "A" monogram (same path used by the preloader CSS mask). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 64" className={className} aria-hidden="true" focusable="false">
      <path
        fillRule="evenodd"
        fill="currentColor"
        d="M8 60 L38 4 H50 L82 60 H64 L56 44 H32 L24 60 Z M44 18 L34 38 H54 Z"
      />
    </svg>
  );
}

/**
 * Header wordmark. Renders light + dark variants stacked; the header's
 * `.is-solid` state cross-fades between them via CSS.
 * `data-nav-logo` lets the preloader measure its fly-to target.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <a
      href="#home"
      data-nav-logo
      aria-label={`${siteConfig.brand.fullName} — home`}
      className={cn('relative inline-flex items-center gap-3', className)}
    >
      <span className="ax-logo-light-v flex items-center gap-3">
        <LogoMark className="h-7 w-12 text-[#f5f2ec]" />
        <span className="flex flex-col leading-none">
          <span className="font-display text-[21px] font-medium tracking-[0.3em] text-[#f5f2ec]">
            {siteConfig.brand.name}
          </span>
          <span className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.44em] text-gold-light">
            {siteConfig.brand.suffix}
          </span>
        </span>
      </span>
      <span className="ax-logo-dark-v absolute inset-0 flex items-center gap-3" aria-hidden="true">
        <LogoMark className="h-7 w-12 text-ink" />
        <span className="flex flex-col leading-none">
          <span className="font-display text-[21px] font-medium tracking-[0.3em] text-ink">
            {siteConfig.brand.name}
          </span>
          <span className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.44em] text-bronze-d">
            {siteConfig.brand.suffix}
          </span>
        </span>
      </span>
    </a>
  );
}
