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
const MARK = { width: 460, height: 298 };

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
    <svg viewBox="0 0 140 84" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <path
        className="ax-swoosh-path ax-swoosh-blue"
        d="M10 48 C16 22 48 8 78 10 C94 12 108 22 112 36"
        fill="none"
        stroke={blue}
        strokeWidth="5"
        strokeLinecap="round"
        pathLength={1}
      />
      <path
        className="ax-swoosh-path ax-swoosh-teal"
        d="M16 40 C24 60 50 72 76 70 C98 68 114 56 118 40"
        fill="none"
        stroke={teal}
        strokeWidth="5"
        strokeLinecap="round"
        pathLength={1}
      />
      <path
        className="ax-swoosh-path ax-swoosh-teal"
        d="M28 48 C44 62 70 66 92 56 C102 51 108 44 110 36"
        fill="none"
        stroke={teal}
        strokeWidth="3.5"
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
