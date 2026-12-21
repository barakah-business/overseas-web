import Image from 'next/image';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

/**
 * Supplied Overseas Property & Business Consultants logo
 * (master: public/image.png; variants in config/site.ts → logo).
 *
 * Single component reused in header, footer, mobile drawer and (via
 * LogoMark) the preloader. Animation is hover/focus-only:
 *  · Resting: refined greyscale raster (night variant: white silhouette).
 *  · Hover / :focus-visible: full-colour layer revealed by one
 *    clip-path ellipse bloom from the oval centre — 340ms,
 *    cubic-bezier(.22,1,.36,1), no delay, no scale/translate.
 *    (Raster elliptical form of the circle bloom; same timing.)
 *  · Leave/blur: same 340ms reverse.
 *  · prefers-reduced-motion: 120ms opacity crossfade, no clip-path.
 *  · Touch (no hover): colour always visible.
 * Never triggered by scroll or header state changes.
 */
const LOCKUP = { width: 1200, height: 405 };
const MARK = { width: 435, height: 298 };

/** Swoosh mark (raster crop) — preloader and compact placements. */
export function LogoMark({
  variant = 'color',
  className,
}: {
  variant?: 'color' | 'light';
  className?: string;
}) {
  return (
    <Image
      src={variant === 'light' ? siteConfig.logo.markLight : siteConfig.logo.mark}
      alt=""
      width={MARK.width}
      height={MARK.height}
      className={cn('object-contain', className)}
      priority={variant === 'color'}
    />
  );
}

export default function Logo({
  variant = 'color',
  className,
}: {
  variant?: 'color' | 'light';
  className?: string;
}) {
  const src = variant === 'light' ? siteConfig.logo.light : siteConfig.logo.dark;
  return (
    <a
      href="#home"
      data-nav-logo
      aria-label={`${siteConfig.brand.fullName} — home`}
      className="ax-logo-link relative inline-flex shrink-0 items-center"
    >
      <span className={cn('relative block', className ?? 'h-11')} style={{ aspectRatio: '1200 / 405' }}>
        {/* Greyscale resting layer */}
        <Image
          src={src}
          alt=""
          width={LOCKUP.width}
          height={LOCKUP.height}
          priority={variant === 'color'}
          className={cn('ax-logo-base-img absolute inset-0 h-full w-full', variant === 'light' && 'ax-logo-base-light')}
        />
        {/* Colour layer — single oval clip bloom on hover/focus */}
        <Image
          src={src}
          alt=""
          width={LOCKUP.width}
          height={LOCKUP.height}
          className="ax-logo-colour absolute inset-0 h-full w-full"
        />
        <span className="sr-only">{siteConfig.logo.alt}</span>
      </span>
    </a>
  );
}
