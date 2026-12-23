import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import type { NewsRecord } from '@/lib/siteTypes';
import { getNews, getNewsBySlug } from '@/src/server/queries';
import { siteConfig } from '@/config/site';
import AdvisorCTA from '@/components/AdvisorCTA';

/**
 * NEWS DETAIL — /news/[slug] (dynamic from @/data/news).
 *
 * Everything rendered comes from the typed record — nothing is invented:
 *  - Date / reading time render only when the record carries real values
 *    (seeds are `date: null` / `readingTime: 'TBD'` → both omitted).
 *  - Author renders only when a real author is supplied (none is); the
 *    JSON-LD then attributes the Organization instead of a person.
 *  - Body renders the record's `body` paragraphs when supplied, else the
 *    supplied excerpt as the sole paragraph. No hard-coded claims.
 *  - Draft (placeholder) records show a banner in development only.
 *  - Related insights need ≥3 same-category records, otherwise omitted.
 */

export async function generateStaticParams() {
  const news = await getNews();
  return news.map((n) => ({ slug: n.slug }));
}

const meaningful = (v?: string | null) => typeof v === 'string' && v.trim().length > 0;

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : null;

const readingTimeLabel = (n: NewsRecord) =>
  n.readingTime.trim() && n.readingTime.trim().toUpperCase() !== 'TBD' ? n.readingTime : null;

/** Dev-only draft banner (same env gate as the /properties placeholder banner). */
const showDraftBannerFor = (n: NewsRecord) =>
  n.isPlaceholder &&
  process.env.NODE_ENV === 'development' &&
  process.env.NEXT_PUBLIC_PLACEHOLDER_BANNER !== 'false';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);
  if (!article) return { title: 'Article Not Found | Overseas Property & Business Consultants' };

  const title = `${article.title} | Overseas Property & Business Consultants`;
  // Meta from the supplied excerpt only; omitted entirely when missing.
  const description = meaningful(article.excerpt) ? article.excerpt.trim() : undefined;

  return {
    title,
    ...(description ? { description } : {}),
    alternates: { canonical: `/news/${article.slug}` },
    openGraph: {
      title,
      ...(description ? { description } : {}),
      url: `/news/${article.slug}`,
      type: 'article',
      images: article.heroImage ? [{ url: article.heroImage, alt: article.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      ...(description ? { description } : {}),
      images: article.heroImage ? [article.heroImage] : undefined,
    },
  };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [article, news] = await Promise.all([getNewsBySlug(slug), getNews()]);
  if (!article) notFound();

  const date = formatDate(article.date);
  const readingTime = readingTimeLabel(article);
  const bodyParagraphs = article.body?.filter(meaningful) ?? [];
  const paragraphs = bodyParagraphs.length > 0 ? bodyParagraphs : meaningful(article.excerpt) ? [article.excerpt] : [];
  const related = news.filter((n) => (n.category === article.category || n.articleType === article.articleType) && n.slug !== article.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        // NewsArticle only for real, dated, non-placeholder articles.
        '@type': !article.isPlaceholder && article.date ? 'NewsArticle' : 'Article',
        headline: article.title,
        ...(meaningful(article.excerpt) ? { description: article.excerpt } : {}),
        ...(article.heroImage ? { image: [article.heroImage] } : {}),
        ...(article.date ? { datePublished: article.date } : {}),
        author: article.author?.name
          ? { '@type': 'Person', name: article.author.name }
          : {
              '@type': 'Organization',
              name: siteConfig.brand.fullName,
              url: siteConfig.seo.url,
            },
        publisher: {
          '@type': 'Organization',
          name: siteConfig.brand.fullName,
          url: siteConfig.seo.url,
          logo: { '@type': 'ImageObject', url: `${siteConfig.seo.url}${siteConfig.logo.dark}` },
        },
        mainEntityOfPage: `${siteConfig.seo.url}/news/${article.slug}`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.seo.url },
          { '@type': 'ListItem', position: 2, name: 'News & Insights', item: `${siteConfig.seo.url}/news` },
          {
            '@type': 'ListItem',
            position: 3,
            name: article.title,
            item: `${siteConfig.seo.url}/news/${article.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Draft banner — development only */}
      {showDraftBannerFor(article) ? (
        <p
          role="status"
          className="bg-[#B03A2E] px-6 py-3 text-center text-[11px] font-bold uppercase tracking-[0.16em] text-white"
        >
          Draft — placeholder content, subject to confirmation
        </p>
      ) : null}

      {/* 1 + 2) Breadcrumb + hero */}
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
              <li>
                <Link href="/news" className="transition-colors hover:text-[#7FD1AE]">
                  News &amp; Insights
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="line-clamp-1 max-w-[420px] text-[#7FD1AE]">
                {article.title}
              </li>
            </ol>
          </nav>
          <span className="inline-block rounded-full bg-brand-blue px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
            {article.category}
          </span>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.08] tracking-[-0.01em]">
            {article.title}
          </h1>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/65">
            {article.articleType ? <span>{article.articleType}</span> : null}
            {date ? (
              <>
                <span aria-hidden="true">·</span>
                <time dateTime={article.date ?? undefined}>{date}</time>
              </>
            ) : null}
            {readingTime ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{readingTime}</span>
              </>
            ) : null}
            {article.author?.name ? (
              <>
                <span aria-hidden="true">·</span>
                <span>By {article.author.name}</span>
              </>
            ) : null}
            {article.isPlaceholder ? (
              <>
                <span aria-hidden="true">·</span>
                <span>Guide in preparation</span>
              </>
            ) : null}
          </p>
        </div>
      </section>

      {/* 3) Article body — from the typed record only */}
      <section className="bg-paper py-20 md:py-28" aria-labelledby="article-title">
        <div className="ax-container">
          <h2 id="article-title" className="sr-only">
            {article.title}
          </h2>
          {article.heroImage ? (
            <figure className="relative aspect-[16/9] overflow-hidden rounded-[16px] bg-[var(--card)]">
              <Image
                src={article.heroImage}
                alt={article.title}
                fill
                priority
                sizes="(max-width:768px) 100vw, 66vw"
                className="object-cover"
              />
            </figure>
          ) : null}

          <div className="mt-10 max-w-3xl">
            {paragraphs.length > 0 ? (
              paragraphs.map((p, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'font-display text-[22px] font-light leading-relaxed text-ink'
                      : 'mt-5 leading-relaxed text-ink-2'
                  }
                >
                  {p}
                </p>
              ))
            ) : (
              <p className="leading-relaxed text-ink-2">Article body available on request.</p>
            )}
          </div>

          {/* 4) Author bio — only when a real author is supplied */}
          {article.author?.name ? (
            <aside className="mt-12 max-w-3xl rounded-[16px] border border-[var(--line)] bg-paper-2 p-7" aria-label="About the author">
              <p className="ax-eyebrow text-brand-blue-deep">AUTHOR</p>
              <h3 className="mt-3 font-display text-[24px] font-light text-ink">{article.author.name}</h3>
              {article.author.role ? <p className="mt-1 text-sm font-semibold text-ink-2">{article.author.role}</p> : null}
              {meaningful(article.author.bio) ? (
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{article.author.bio}</p>
              ) : null}
            </aside>
          ) : null}
        </div>
      </section>

      {/* 5) Related insights — same category, only when at least 3 exist */}
      {related.length >= 3 ? (
        <section className="bg-paper-2 py-20 md:py-28" aria-labelledby="related-title">
          <div className="ax-container">
            <p className="ax-eyebrow text-brand-blue-deep">RELATED INSIGHTS</p>
            <h2
              id="related-title"
              className="ax-h2 mt-5 font-display text-[34px] font-light leading-tight text-ink"
            >
              More on <em className="italic text-brand-teal">{article.category}</em>
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {related.map((n) => (
                <article
                  key={n.slug}
                  data-placeholder={n.isPlaceholder || undefined}
                  className="group flex flex-col overflow-hidden rounded-[16px] border border-[var(--line)] bg-paper"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={n.heroImage}
                      alt=""
                      fill
                      sizes="(max-width:768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                      {n.category}
                      {n.isPlaceholder ? ' · Guide in preparation' : ''}
                    </p>
                    <h3 className="mt-3 font-display text-[22px] font-light leading-tight text-ink">
                      <Link href={`/news/${n.slug}`} className="transition-colors hover:text-brand-blue-deep">
                        {n.title}
                      </Link>
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-2">{n.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6) CTA */}
      <section className="bg-night px-6 py-20 text-paper md:py-28" aria-labelledby="cta-title">
        <div className="ax-container">
          <h2
            id="cta-title"
            className="ax-h2 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em]"
          >
            Discuss Your Next Move <em className="italic text-[#7FD1AE]">with an Advisor</em>
          </h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-white/70">
            Tell us the destination and what you are considering. We confirm current availability, prices
            and next steps with the relevant parties.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 [&>button]:w-auto">
            <AdvisorCTA />
            <Link href="/properties" className="ax-btn ax-btn-glass">
              Explore Properties <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7) Disclaimer microcopy (footer renders below, per layout) */}
      <section className="bg-paper-2 px-6 py-12" aria-label="Disclaimer">
        <div className="ax-container">
          <p className="max-w-4xl text-[11px] leading-relaxed text-ink-2">{siteConfig.brand.disclaimer}</p>
        </div>
      </section>
    </>
  );
}
