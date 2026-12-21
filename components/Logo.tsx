import Image from 'next/image';
import { brandConfig } from '@/config/brand';
import { cn } from '@/lib/utils';

/**
 * Supplied logo (drop-in at config/brand.ts logo paths).
 * `variant="dark"` for paper surfaces, `"light"` for night sections.
 * `data-nav-logo` lets the preloader measure its fly-to target.
 */
export default function Logo({
  variant = 'dark',
  className,
}: {
  variant?: 'dark' | 'light';
  className?: string;
}) {
  return (
    <a
      href="#home"
      data-nav-logo
      aria-label={`${brandConfig.publicName} — home`}
      className={cn('inline-flex shrink-0 items-center', className)}
    >
      <Image
        src={variant === 'light' ? brandConfig.logo.light : brandConfig.logo.dark}
        alt={brandConfig.logo.alt}
        width={360}
        height={72}
        priority={variant === 'dark'}
        className="h-10 w-auto md:h-11"
      />
    </a>
  );
}
