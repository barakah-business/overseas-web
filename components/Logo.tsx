'use client';

import { useId } from 'react';
import { brandConfig } from '@/config/brand';
import { cn } from '@/lib/utils';

interface LogoColors {
  blue: string;
  teal: string;
  script: string;
}

const COLOR: LogoColors = { blue: '#0B6FB8', teal: '#0E9B78', script: '#172A36' };
const LIGHT: LogoColors = { blue: '#7FC3EF', teal: '#2BAE85', script: '#F7F5F0' };

/**
 * The swoosh “O” mark from the supplied artwork — blue upper arc,
 * teal/green lower arcs. Used standalone (preloader) and as the
 * leading letter of the full lockup.
 */
export function LogoMark({
  variant = 'color',
  className,
}: {
  variant?: 'color' | 'light';
  className?: string;
}) {
  const rawId = useId().replace(/[:]/g, '');
  const gradId = `ax-swoosh-${rawId}`;
  const c = variant === 'light' ? LIGHT : COLOR;
  return (
    <svg viewBox="0 0 140 84" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="140" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.teal} />
          <stop offset="0.55" stopColor={c.blue} />
          <stop offset="1" stopColor={c.blue} />
        </linearGradient>
      </defs>
      {/* Upper blue arc */}
      <path
        fill={c.blue}
        d="M8 50 C12 22 44 6 76 8 C96 10 112 20 116 34 C117 40 112 46 104 48 C108 38 100 26 82 21 C54 13 24 28 14 52 C11 58 7 58 8 50 Z"
      />
      {/* Lower teal/green arcs */}
      <path
        fill={c.teal}
        d="M14 42 C20 64 48 78 76 76 C100 74 118 60 122 42 C123 34 118 28 112 28 C116 44 106 62 82 68 C56 74 28 62 18 44 C15 39 12 38 14 42 Z"
      />
      <path
        d="M28 48 C44 64 72 68 94 58 C104 53 110 46 112 38"
        fill="none"
        stroke={c.teal}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <title>{brandConfig.publicName}</title>
      <desc>Blue and teal swoosh forming the letter O</desc>
    </svg>
  );
}

/**
 * Full lockup recreation of the supplied logo artwork:
 * swoosh “O” + blue brush-script “verseas” + charcoal script
 * “Properties & Business Consultants” (artwork wording kept as-is;
 * the public brand name remains singular in all copy/config).
 *
 * Default state is black-and-white (grayscale); hovering or focusing
 * the link animates it into full colour (see .ax-logo-svg in
 * styles/components.css). `variant="light"` is the night-background
 * version (pale blue/teal + paper script; B/W state is pure white).
 */
export default function Logo({
  variant = 'color',
  className,
}: {
  variant?: 'color' | 'light';
  className?: string;
}) {
  const c = variant === 'light' ? LIGHT : COLOR;
  const scriptFont = 'var(--font-script-next), "Segoe Script", cursive';
  return (
    <a
      href="#home"
      data-nav-logo
      aria-label={`${brandConfig.publicName} — home`}
      className="ax-logo-link inline-flex shrink-0 items-center"
    >
      <svg
        viewBox="0 0 400 150"
        role="img"
        aria-hidden="true"
        focusable="false"
        className={cn(
          'ax-logo-svg w-auto',
          variant === 'light' && 'ax-logo-svg-light',
          className ?? 'h-11',
        )}
      >
        {/* Swoosh O */}
        <g transform="translate(0,8)">
          <path
            fill={c.blue}
            d="M8 50 C12 22 44 6 76 8 C96 10 112 20 116 34 C117 40 112 46 104 48 C108 38 100 26 82 21 C54 13 24 28 14 52 C11 58 7 58 8 50 Z"
          />
          <path
            fill={c.teal}
            d="M14 42 C20 64 48 78 76 76 C100 74 118 60 122 42 C123 34 118 28 112 28 C116 44 106 62 82 68 C56 74 28 62 18 44 C15 39 12 38 14 42 Z"
          />
          <path
            d="M28 48 C44 64 72 68 94 58 C104 53 110 46 112 38"
            fill="none"
            stroke={c.teal}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
        {/* "verseas" — the swoosh forms the O */}
        <text
          x="112"
          y="92"
          textLength="268"
          lengthAdjust="spacingAndGlyphs"
          fill={c.blue}
          style={{ fontFamily: scriptFont, fontSize: '78px', fontWeight: 700, letterSpacing: '-2px' }}
        >
          verseas
        </text>
        {/* Signature line, artwork wording kept as supplied */}
        <text
          x="58"
          y="136"
          textLength="336"
          lengthAdjust="spacingAndGlyphs"
          fill={c.script}
          style={{ fontFamily: scriptFont, fontSize: '30px', fontWeight: 500 }}
        >
          Properties &amp; Business Consultants
        </text>
      </svg>
    </a>
  );
}
