import Image from 'next/image';
import { brandConfig } from '@/config/brand';
import { cn } from '@/lib/utils';

/**
 * Supplied logo artwork (master: public/image.png), derived into
 * transparent variants:
 *  - lockup colour (paper surfaces)  public/logo-dark.png   1200×405
 *  - lockup pale (night surfaces)    public/logo-light.png  1200×405
 *  - swoosh mark                     public/logo-mark.png (+ -light) 460×298
 * The artwork's own wording ("Properties & Business Consultants") is
 * kept as-is; the public brand name remains singular in all copy.
 *
 * Default rendering is black-and-white via CSS filter; hovering or
 * focusing the link animates into full colour (.ax-logo-svg).
 */
const LOCKUP = { width: 1200, height: 405 };
const MARK = { width: 460, height: 298 };

/** Swoosh “O” mark — preloader and compact placements. */
export function LogoMark({
  variant = 'color',
  className,
}: {
  variant?: 'color' | 'light';
  className?: string;
}) {
  return (
    <Image
      src={variant === 'light' ? brandConfig.logo.markLight : brandConfig.logo.mark}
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
  return (
    <a
      href="#home"
      data-nav-logo
      aria-label={`${brandConfig.publicName} — home`}
      className="ax-logo-link inline-flex shrink-0 items-center"
    >
      <Image
        src={variant === 'light' ? brandConfig.logo.light : brandConfig.logo.dark}
        alt={brandConfig.logo.alt}
        width={LOCKUP.width}
        height={LOCKUP.height}
        priority={variant === 'color'}
        className={cn(
          'ax-logo-svg w-auto',
          variant === 'light' && 'ax-logo-svg-light',
          className ?? 'h-11',
        )}
      />
    </a>
  );
}
