import Image from 'next/image';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

/**
 * Supplied Overseas Property & Business Consultants logo
 * (master: public/image.png; variants in config/site.ts → logo).
 *
 * Hover/focus animation (single component, header + footer):
 *  · Resting: greyscale raster (night variant: white silhouette).
 *  · Hover/focus-visible: the oval swoosh traces itself via SVG
 *    stroke-dashoffset (blue, then teal delayed ~120ms, 800ms total),
 *    then the full-colour layer blooms from the oval centre via
 *    clip-path ellipse (700ms, after the trace); whole logo lifts
 *    translateY(-1px) scale(1.015). Leave reverses in ~450ms.
 *  · prefers-reduced-motion: 150ms opacity crossfade only.
 *  · Touch (no hover): colour always visible.
 * Never triggered by scroll or header state.
 */
const LOCKUP = { width: 1200, height: 405 };
const MARK = { width: 435, height: 298 };

/** Swoosh stroke paths (blue upper arc, teal lower arcs) — draw on hover/preloader. */
export function LogoSwooshStroke({
  variant = 'color',
  className,
}: {
  variant?: 'color' | 'light';
  className?: string;
}) {
  const blue = variant === 'light' ? '#7FC3EF' : '#0B6FB8';
  const teal = variant === 'light' ? '#2BAE85' : '#0E9B78';
  return (
    <svg viewBox="0 0 435 298" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <path
        className="ax-swoosh-path ax-swoosh-blue"
        d="M25 177 C43 71 155 21 261 32 C317 39 366 78 379 135"
        fill="none"
        stroke={blue}
        strokeWidth="16"
        strokeLinecap="round"
        pathLength={1}
      />
      <path
        className="ax-swoosh-path ax-swoosh-teal"
        d="M43 142 C68 220 162 270 249 263 C317 256 373 206 385 142"
        fill="none"
        stroke={teal}
        strokeWidth="16"
        strokeLinecap="round"
        pathLength={1}
      />
      <path
        className="ax-swoosh-path ax-swoosh-teal"
        d="M81 170 C137 227 236 241 305 199 C335 177 354 152 360 124"
        fill="none"
        stroke={teal}
        strokeWidth="11"
        strokeLinecap="round"
        pathLength={1}
      />
    </svg>
  );
}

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
        {/* Colour layer, blooms from the oval on hover */}
        <Image
          src={src}
          alt=""
          width={LOCKUP.width}
          height={LOCKUP.height}
          className="ax-logo-colour absolute inset-0 h-full w-full"
        />
        {/* Swoosh trace overlay */}
        <LogoSwooshStroke
          variant={variant}
          className="absolute left-0 top-[7%] h-[58%] w-[33%]"
        />
        <span className="sr-only">{siteConfig.logo.alt}</span>
      </span>
    </a>
  );
}
