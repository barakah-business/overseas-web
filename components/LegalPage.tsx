import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/config/site';

/**
 * Shared legal stub template (/privacy-policy, /terms, /disclaimer,
 * /cookie-policy). These are PLACEHOLDER templates only: no legal text is
 * published here. Real, jurisdiction-specific legal copy must be provided
 * by the client's legal counsel and reviewed before publication — until
 * then every legal page carries the visible notice below and the footer
 * keeps its LEGAL REVIEW REQUIRED marker.
 */

export function legalMetadata(title: string, slug: string): Metadata {
  const fullTitle = `${title} | Overseas Property & Business Consultants`;
  // Minimal meta — no legal claims, no compliance promises, no jurisdictions named.
  const description = `${title} — placeholder template. Legal review required before publication.`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: `/${slug}` },
    openGraph: { title: fullTitle, description, url: `/${slug}`, type: 'website' },
    twitter: { card: 'summary_large_image', title: fullTitle, description },
    robots: { index: true, follow: true },
  };
}

export default function LegalPage({ title, slug }: { title: string; slug: string }) {
  const fullTitle = `${title} | Overseas Property & Business Consultants`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: fullTitle,
        url: `${siteConfig.seo.url}/${slug}`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.seo.url },
          { '@type': 'ListItem', position: 2, name: title, item: `${siteConfig.seo.url}/${slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1 + 2) Breadcrumb + H1 */}
      <section className="bg-night px-6 pb-20 pt-36 text-paper md:pb-28 md:pt-44">
        <div className="ax-container">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">
              <li>
                <Link href="/" className="transition-colors hover:text-[#7FD1AE]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[#7FD1AE]">
                {title}
              </li>
            </ol>
          </nav>
          <h1 className="ax-h1 font-display font-light leading-[1.06] tracking-[-0.01em]">{title}</h1>
        </div>
      </section>

      {/* 3) Top notice — visible on every legal stub */}
      <p
        role="alert"
        className="border-b border-[var(--line)] bg-[#FDEFD8] px-6 py-4 text-center text-sm font-semibold leading-relaxed text-ink"
      >
        LEGAL REVIEW REQUIRED — placeholder template. Replace with jurisdiction-specific legal text provided by
        the client’s legal counsel before publication.
      </p>

      {/* Stub body — no legal claims are made on this page yet */}
      <section className="bg-paper px-6 py-20 md:py-28" aria-label={`${title} — placeholder`}>
        <div className="ax-container max-w-3xl">
          <p className="font-display text-[26px] font-light leading-relaxed text-ink">
            This {title} page is a placeholder template. No legal text is published here yet.
          </p>
          <p className="mt-6 leading-relaxed text-ink-2">
            Jurisdiction-specific legal text for this page will be published here once it has been provided by
            the client’s legal counsel and approved for publication. Until then, please treat this page as a
            template only, and contact us with any questions.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="ax-btn ax-btn-dark">
              Contact Us <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/" className="ax-btn ax-btn-brand">
              Back to Home <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Global disclaimer microcopy */}
          <p className="mt-12 border-t border-[var(--line)] pt-6 text-[11px] leading-relaxed text-ink-2">
            {siteConfig.brand.disclaimer}
          </p>
        </div>
      </section>
    </>
  );
}
