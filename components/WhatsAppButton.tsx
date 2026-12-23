'use client';

import { cn } from '@/lib/utils';
import { WHATSAPP_GENERIC_LINK } from '@/lib/whatsapp';

/**
 * The one shared WhatsApp button/link for the whole site.
 * Brand styling per Meta's WhatsApp brand resources: green #25D366 with
 * dark text (#111B21 — white on #25D366 is only ~2:1 contrast) and the
 * unaltered WhatsApp glyph. Subtle lift + icon movement on hover/focus,
 * press state, and an optional attention pulse that stops within 5s;
 * all motion is disabled for reduced-motion users (see .ax-wa-btn CSS).
 */
export function WhatsAppIcon({ className, ...rest }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...rest}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

export default function WhatsAppButton({
  href = WHATSAPP_GENERIC_LINK,
  label = 'WhatsApp Us',
  variant = 'button',
  pulse = false,
  className,
}: {
  href?: string;
  label?: string;
  /** button: pill CTA · inline: text link with icon · icon: icon-only (44px) */
  variant?: 'button' | 'inline' | 'icon';
  pulse?: boolean;
  className?: string;
}) {
  /* Preview behaviour (2026-12-23): "WhatsApp us" opens the on-site chat
     preview for now; the href stays the real wa.me link (right-click /
     open-in-new-tab, and the eventual live channel). */
  const openPreview = (e: React.MouseEvent) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('ax:open-chat'));
  };

  if (variant === 'inline') {
    return (
      <a
        href={href}
        onClick={openPreview}
        className={cn('ax-wa-inline', className)}
        aria-label={label === 'WhatsApp Us' ? 'Chat with us on WhatsApp' : undefined}
      >
        <WhatsAppIcon className="h-4 w-4 shrink-0" />
        {label}
      </a>
    );
  }
  if (variant === 'icon') {
    return (
      <a
        href={href}
        onClick={openPreview}
        className={cn('ax-wa-btn ax-wa-icon', pulse && 'ax-wa-pulse', className)}
        aria-label="Chat with us on WhatsApp"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>
    );
  }
  return (
    <a
      href={href}
      onClick={openPreview}
      className={cn('ax-wa-btn', pulse && 'ax-wa-pulse', className)}
    >
      <WhatsAppIcon className="ax-wa-icon-glyph h-5 w-5 shrink-0" />
      {label}
    </a>
  );
}
