import 'server-only';

/**
 * Server-only read path. Every function reads via Payload's Local API
 * (no HTTP to our own /api). Shapes match the existing component contracts
 * (src/lib/siteTypes.ts) so no UI rewrite was needed.
 *
 * Pre-seed fallback: when MONGODB_URI/PAYLOAD_SECRET are unset (local dev
 * without Docker services) or the database is unreachable/empty, results
 * fall back to the typed seed records in /data (which `npm run seed`
 * writes into MongoDB, flagged isPlaceholder). Once seeded, the database
 * wins. See AGENTS.md "Known caveats".
 */
import { draftMode } from 'next/headers';
import { getPayloadClient, hasDatabaseConfig } from './payload';
import type { SearchEntry } from '@/lib/searchIndex';
import type {
  ArticleType,
  CategoryInfo,
  JourneyStep,
  Market,
  NewsRecord,
  PropertyOpportunity,
  Resource,
  ServiceDiscipline,
  Vacancy,
} from '@/lib/siteTypes';

// --- Seed fallback source (only used pre-seed / DB-unavailable) ---
import { markets as seedMarkets } from '@/data/markets';
import { properties as seedProperties } from '@/data/properties';
import { categories as seedCategories } from '@/data/categories';
import { disciplines as seedServices } from '@/data/services';
import { buyerJourney as seedJourney } from '@/data/journey';
import { resources as seedResources } from '@/data/resources';
import { news as seedNews, articleTypeBySlug, destinationIdsBySlug } from '@/data/news';
import { servicePrinciples as seedPrinciples } from '@/data/content';
import { vacancies as seedVacancies } from '@/data/careers';
import { siteConfig } from '@/config/site';

export type SiteNewsRecord = NewsRecord & {
  articleType: ArticleType | string;
  marketIds: string[];
};

export interface PropertyFilters {
  marketId?: string;
  marketSlug?: string;
  category?: string;
  stage?: string;
  featuredOnly?: boolean;
}

export interface NewsFilters {
  category?: string;
  destination?: string;
  marketSlug?: string;
}

export interface SiteSettings {
  publicName: string;
  workingName: string;
  legalName?: string;
  contact: { phone: string; email: string; whatsappHref: string; address: string };
  socials: { label: string; href: string }[];
  legalUrls: { privacyPolicy: string; terms: string; disclaimer: string; cookiePolicy: string };
  features: { heroLoop: boolean; globe: boolean; seasonalLayer: boolean; preloaderEnabled: boolean };
  defaultSeo: { title: string; description: string };
  servicePrinciples: { title: string; text: string }[];
}

type Doc = Record<string, unknown>;

const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
const num = (v: unknown, fallback = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const bool = (v: unknown, fallback = false): boolean => (typeof v === 'boolean' ? v : fallback);

function mediaUrl(field: unknown, fallbackUrl: unknown): string {
  if (field && typeof field === 'object') {
    const filename = (field as Doc).filename;
    // Local-volume uploads are served same-origin by /media/[...path].
    if (typeof filename === 'string' && filename) return `/media/${encodeURIComponent(filename)}`;
    const url = (field as Doc).url;
    if (typeof url === 'string' && url) return url;
  }
  if (typeof field === 'string' && field.startsWith('http')) return field;
  return str(fallbackUrl);
}

function relSlug(field: unknown): string {
  if (field && typeof field === 'object') return str((field as Doc).slug) || str((field as Doc).id);
  return str(field);
}

function lexicalToParagraphs(node: unknown): string[] {
  const out: string[] = [];
  const textOf = (n: unknown): string => {
    if (!n || typeof n !== 'object') return '';
    const d = n as Doc;
    if (typeof d.text === 'string') return d.text;
    const children = Array.isArray(d.children) ? d.children : [];
    return children.map(textOf).join('');
  };
  const walk = (n: unknown) => {
    if (!n || typeof n !== 'object') return;
    const d = n as Doc;
    if (d.type === 'paragraph' || d.type === 'heading') {
      const t = textOf(n).trim();
      if (t) out.push(t);
      return;
    }
    const children = Array.isArray(d.children) ? d.children : [];
    children.forEach(walk);
  };
  walk(node);
  return out;
}

const seedSettings = (): SiteSettings => ({
  publicName: 'Overseas Property & Business Consultants',
  workingName: 'Overseas Property & Business Consultants',
  legalName: undefined,
  contact: { phone: '', email: '', whatsappHref: siteConfig.brand.whatsappHref, address: '' },
  socials: [],
  legalUrls: {
    privacyPolicy: '/privacy-policy',
    terms: '/terms',
    disclaimer: '/disclaimer',
    cookiePolicy: '/cookie-policy',
  },
  features: {
    heroLoop: siteConfig.features.heroLoop,
    globe: siteConfig.features.globe,
    seasonalLayer: siteConfig.features.seasonalLayer,
    preloaderEnabled: siteConfig.features.preloader,
  },
  defaultSeo: { title: siteConfig.seo.title, description: siteConfig.seo.description },
  servicePrinciples: seedPrinciples.map((p) => ({ title: p.title, text: p.text })),
});

// ---------------------------------------------------------------- mapping
function mapMarket(d: Doc): Market {
  const citiesRaw = d.cities;
  const cities: string[] = Array.isArray(citiesRaw)
    ? citiesRaw.map((c) => (typeof c === 'string' ? c : str((c as Doc)?.city))).filter(Boolean)
    : [];
  const slug = str(d.slug);
  // Coming-soon markets publish no cities (read-side defence in depth).
  // Greece went live 2026-12-24 per client instruction — no slug-specific rules.
  const comingSoon = d.status === 'coming-soon';
  return {
    id: slug || str(d.id),
    label: str(d.label),
    slug,
    status: comingSoon ? 'coming-soon' : d.status === 'coming-soon' ? 'coming-soon' : 'live',
    cities: comingSoon ? [] : cities,
    summary: str(d.summary),
    heroImage: mediaUrl(d.heroImage, d.heroImageUrl),
    panelEyebrow: str(d.panelEyebrow),
    panelCopy: str(d.panelCopy),
    ctaLabel: str(d.ctaLabel),
    lat: num(d.lat),
    lng: num(d.lng),
    note: str(d.note),
    inventoryCount: typeof d.inventoryCount === 'number' ? d.inventoryCount : undefined,
  };
}

function mapProperty(d: Doc): PropertyOpportunity {
  const cityRelObj =
    d.cityRel && typeof d.cityRel === 'object' ? (d.cityRel as Doc) : null;
  const cityRelId = cityRelObj ? str(cityRelObj.id) : str(d.cityRel);
  const cityRelName = cityRelObj ? str(cityRelObj.name) : '';
  const imagesRaw = Array.isArray(d.images) ? d.images : [];
  const images = imagesRaw.map((img) => {
    const row = img as Doc;
    return mediaUrl(row.image, row.imageUrl);
  }).filter(Boolean) as [string, string];
  const priceFrom = typeof d.priceFrom === 'number' ? d.priceFrom : undefined;
  const currency = typeof d.currency === 'string' && d.currency ? d.currency : undefined;
  const onRequest = bool(d.priceOnRequest, priceFrom == null);
  return {
    id: str(d.slug) || str(d.id),
    slug: str(d.slug),
    title: str(d.title),
    marketId: relSlug(d.market),
    city: cityRelName || str(d.city),
    cityId: cityRelId || undefined,
    cityIsActive: cityRelObj ? cityRelObj.isActive !== false : undefined,
    district: str(d.district) || undefined,
    country: str(d.country),
    propertyType: d.propertyType as PropertyOpportunity['propertyType'],
    stage: d.stage as PropertyOpportunity['stage'],
    // Price fields: verified price OR price-on-request, never both (enforced on write).
    priceFrom: !onRequest ? priceFrom : undefined,
    currency: !onRequest ? currency : undefined,
    unitMix: str(d.unitMix),
    areaRange: str(d.areaRange),
    summary: str(d.summary),
    images: [images[0] ?? '', images[1] ?? images[0] ?? ''],
    sellerOrDeveloper: str(d.sellerOrDeveloper) || undefined,
    lastVerifiedAt: typeof d.lastVerifiedAt === 'string' ? d.lastVerifiedAt.slice(0, 10) : null,
    sourceStatus: d.sourceStatus === 'verified' ? 'verified' : 'subject-to-confirmation',
    isPlaceholder: bool(d.isPlaceholder),
    featured: bool(d.featured),
    isActive: d.isActive === false ? false : true,
    deletedAt: typeof d.deletedAt === 'string' ? d.deletedAt : null,
  };
}

function mapResource(d: Doc): Resource {
  const approved = d.status === 'approved';
  const href = approved ? mediaUrl(d.pdfFile, d.pdfUrl) : '';
  return { title: str(d.title), description: str(d.description), href: href ? href : null };
}

function mapNews(d: Doc): SiteNewsRecord {
  const body = lexicalToParagraphs(d.body);
  const marketIdsRaw = d.market ? [relSlug(d.market)] : [];
  const authorName = str(d.authorName);
  return {
    title: str(d.title),
    slug: str(d.slug),
    date: typeof d.date === 'string' ? d.date.slice(0, 10) : null,
    excerpt: str(d.excerpt),
    heroImage: mediaUrl(d.heroImage, d.heroImageUrl),
    readingTime: str(d.readingTime, 'TBD'),
    category: str(d.category),
    isPlaceholder: bool(d.isPlaceholder),
    body: body.length ? body : undefined,
    author: authorName ? { name: authorName, role: str(d.authorRole) || undefined, bio: str(d.authorBio) || undefined } : undefined,
    articleType: str(d.category),
    marketIds: marketIdsRaw.filter(Boolean),
  };
}

const seedNewsMapped = (): SiteNewsRecord[] =>
  seedNews.map((n) => ({
    ...n,
    articleType: articleTypeBySlug[n.slug] ?? n.category,
    marketIds: destinationIdsBySlug[n.slug] ?? [],
  }));

async function previewOn(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

/** Run a DB read; on any failure (unreachable/empty pre-seed DB) use the seed fallback. */
async function withDb<T>(label: string, fallback: () => T, load: () => Promise<T>, isEmpty: (v: T) => boolean): Promise<T> {
  if (!hasDatabaseConfig()) return fallback();
  try {
    const value = await load();
    if (isEmpty(value)) return fallback();
    return value;
  } catch (err) {
    console.warn(`[queries] ${label}: database unavailable, using /data seed fallback.`, err instanceof Error ? err.message : '');
    return fallback();
  }
}

const byOrder = (a: Doc, b: Doc) => num(a.order) - num(b.order);

// ---------------------------------------------------------------- markets
export async function getMarkets(): Promise<Market[]> {
  return withDb('getMarkets', () => seedMarkets, async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({ collection: 'markets', limit: 100, depth: 1, sort: 'order', overrideAccess: true });
    const docs = (res.docs as Doc[]).sort(byOrder).map(mapMarket);
    // Cities collection is the source of truth when populated: derive each
    // market's public city list from its ACTIVE cities (legacy array fallback).
    try {
      const cityRes = await payload.find({
        collection: 'cities', limit: 500, depth: 1, sort: 'order', overrideAccess: true,
        where: { isActive: { equals: true } } as never,
      });
      const byCountry = new Map<string, Doc[]>();
      for (const c of cityRes.docs as Doc[]) {
        const cid = relSlug(c.country) || str((c.country as Doc)?.id);
        if (!cid) continue;
        byCountry.set(cid, [...(byCountry.get(cid) ?? []), c]);
      }
      const rawBySlug = new Map((res.docs as Doc[]).map((d) => [str(d.slug), str(d.id)]));
      for (const m of docs) {
        if (m.status === 'coming-soon') continue;
        const cid = rawBySlug.get(m.slug);
        const cities = cid ? byCountry.get(cid) : undefined;
        if (cities?.length) {
          m.cities = [...cities]
            .sort((a, b) => num(a.order) - num(b.order) || str(a.name).localeCompare(str(b.name)))
            .map((c) => str(c.name))
            .filter(Boolean);
        }
      }
    } catch {
      /* Cities collection unavailable pre-migration: legacy array stands. */
    }
    return docs;
  }, (v) => v.length === 0);
}

export async function getMarket(slug: string): Promise<Market | null> {
  const markets = await getMarkets();
  return markets.find((m) => m.slug === slug || m.id === slug) ?? null;
}

/** H05 panel order (UK, Türkiye, UAE, Greece) derived from slugs. Dubai is folded under UAE. */
export async function getTourMarkets(): Promise<Market[]> {
  const order = ['united-kingdom', 'turkiye', 'uae', 'greece'];
  const markets = await getMarkets();
  return order.map((s) => markets.find((m) => m.slug === s)).filter((m): m is Market => Boolean(m));
}

/** Globe markers: the same four destinations (Dubai is a UAE city/marker via UAE). */
export async function getGlobeMarkets(): Promise<Market[]> {
  return getTourMarkets();
}

export async function marketById(id: string): Promise<Market | undefined> {
  return (await getMarkets()).find((m) => m.id === id);
}

// ---------------------------------------------------------------- properties
export async function getProperties(filters: PropertyFilters = {}): Promise<PropertyOpportunity[]> {
  const all = await withDb('getProperties', () => seedProperties, async () => {
    const payload = await getPayloadClient();
    const preview = await previewOn();
    const where: Doc = {};
    if (!preview) where._status = { equals: 'published' };
    const res = await payload.find({
      collection: 'properties', limit: 500, depth: 1, sort: 'title', where: where as never, overrideAccess: true, draft: preview,
    });
    return (res.docs as Doc[]).map(mapProperty);
  }, (v) => v.length === 0);
  // Greece coming-soon: never surface Greece properties in filters/listings.
  const markets = await getMarkets();
  const comingSoonIds = new Set(markets.filter((m) => m.status === 'coming-soon').map((m) => m.id));
  // Hidden publicly: deactivated properties, soft-deleted, inactive-city properties.
  let out = all.filter(
    (p) => !comingSoonIds.has(p.marketId) && p.isActive !== false && !p.deletedAt && p.cityIsActive !== false,
  );
  const alias = (s: string) => (s === 'dubai' ? 'uae' : s);
  const mid = filters.marketId;
  if (mid) out = out.filter((p) => p.marketId === alias(mid));
  const mslug = filters.marketSlug;
  if (mslug) {
    const m = markets.find((x) => x.slug === alias(mslug));
    if (m) out = out.filter((p) => p.marketId === m.id);
  }
  if (filters.category) out = out.filter((p) => p.propertyType === filters.category);
  if (filters.stage) out = out.filter((p) => p.stage === filters.stage);
  if (filters.featuredOnly) out = out.filter((p) => p.featured);
  return out;
}

export async function getProperty(slug: string): Promise<PropertyOpportunity | null> {
  const all = await getProperties();
  return all.find((p) => p.slug === slug) ?? null;
}

// ---------------------------------------------------------------- taxonomy / content
export async function getCategories(): Promise<CategoryInfo[]> {
  return withDb('getCategories', () => seedCategories, async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({ collection: 'categories', limit: 100, depth: 1, sort: 'order' });
    return (res.docs as Doc[]).sort(byOrder).map((d, i) => ({
      slug: str(d.title),
      index: String(i + 1).padStart(2, '0'),
      title: str(d.title),
      description: str(d.description),
      image: mediaUrl(d.image, d.imageUrl),
    }));
  }, (v) => v.length === 0);
}

export async function getServices(): Promise<ServiceDiscipline[]> {
  return withDb('getServices', () => seedServices, async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({ collection: 'services', limit: 100, sort: 'order' });
    return (res.docs as Doc[]).sort(byOrder).map((d) => ({ title: str(d.title), description: str(d.description) }));
  }, (v) => v.length === 0);
}

export async function getJourneySteps(): Promise<JourneyStep[]> {
  return withDb('getJourneySteps', () => seedJourney, async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({ collection: 'journey-steps', limit: 100, sort: 'order' });
    return (res.docs as Doc[]).sort(byOrder).map((d) => ({
      number: num(d.number),
      title: str(d.title),
      description: str(d.description),
    }));
  }, (v) => v.length === 0);
}

export async function getResources(): Promise<Resource[]> {
  return withDb('getResources', () => seedResources, async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({ collection: 'resources', limit: 100, depth: 1, sort: 'order' });
    return (res.docs as Doc[]).sort(byOrder).map(mapResource);
  }, (v) => v.length === 0);
}

export async function getVacancies(): Promise<Vacancy[]> {
  return seedVacancies;
}

// ---------------------------------------------------------------- news
export async function getNews(filters: NewsFilters = {}): Promise<SiteNewsRecord[]> {
  let all = await withDb('getNews', seedNewsMapped, async () => {
    const payload = await getPayloadClient();
    const preview = await previewOn();
    const where: Doc = {};
    if (!preview) where._status = { equals: 'published' };
    const res = await payload.find({
      collection: 'news', limit: 500, depth: 1, sort: '-date', where: where as never, overrideAccess: true, draft: preview,
    });
    return (res.docs as Doc[]).map(mapNews);
  }, (v) => v.length === 0);
  if (filters.category) all = all.filter((n) => n.articleType === filters.category || n.category === filters.category);
  if (filters.destination) all = all.filter((n) => n.marketIds.includes(filters.destination as string));
  if (filters.marketSlug) {
    const markets = await getMarkets();
    const m = markets.find((x) => x.slug === filters.marketSlug);
    if (m) all = all.filter((n) => n.marketIds.includes(m.id));
  }
  return all;
}

export async function getNewsBySlug(slug: string): Promise<SiteNewsRecord | null> {
  const all = await getNews();
  return all.find((n) => n.slug === slug) ?? null;
}

// ---------------------------------------------------------------- settings / search
export async function getGlobalSettings(): Promise<SiteSettings> {
  if (!hasDatabaseConfig()) return seedSettings();
  try {
    const payload = await getPayloadClient();
    const doc = (await payload.findGlobal({ slug: 'settings', depth: 0 })) as unknown as Doc;
    if (!doc || Object.keys(doc).length === 0) return seedSettings();
    const features = (doc.features ?? {}) as Doc;
    const contact = (doc.contact ?? {}) as Doc;
    const legalUrls = (doc.legalUrls ?? {}) as Doc;
    const defaultSeo = (doc.defaultSeo ?? {}) as Doc;
    const principles = Array.isArray(doc.servicePrinciples) ? doc.servicePrinciples : [];
    return {
      publicName: str(doc.publicName, seedSettings().publicName),
      workingName: str(doc.workingName, seedSettings().workingName),
      legalName: str(doc.legalName) || undefined,
      contact: {
        phone: str(contact.phone),
        email: str(contact.email),
        whatsappHref: str(contact.whatsappHref),
        address: str(contact.address),
      },
      socials: Array.isArray(doc.socials)
        ? doc.socials.map((s) => ({ label: str((s as Doc).label), href: str((s as Doc).href) })).filter((s) => s.href)
        : [],
      legalUrls: {
        privacyPolicy: str(legalUrls.privacyPolicy, '/privacy-policy'),
        terms: str(legalUrls.terms, '/terms'),
        disclaimer: str(legalUrls.disclaimer, '/disclaimer'),
        cookiePolicy: str(legalUrls.cookiePolicy, '/cookie-policy'),
      },
      features: {
        heroLoop: bool(features.heroLoop, true),
        globe: bool(features.globe, true),
        seasonalLayer: bool(features.seasonalLayer, false),
        preloaderEnabled: bool(features.preloaderEnabled, true),
      },
      defaultSeo: { title: str(defaultSeo.title), description: str(defaultSeo.description) },
      servicePrinciples: principles.length
        ? principles.map((p) => ({ title: str((p as Doc).title), text: str((p as Doc).text) }))
        : seedPrinciples.map((p) => ({ title: p.title, text: p.text })),
    };
  } catch (err) {
    console.warn('[queries] getGlobalSettings: database unavailable, using seed settings.', err instanceof Error ? err.message : '');
    return seedSettings();
  }
}

export async function getServicePrinciples() {
  return (await getGlobalSettings()).servicePrinciples;
}

/** Derived index (Markets + Properties + News + static pages) — never hand-duplicated. */
export async function getSearchIndex(): Promise<SearchEntry[]> {
  const [markets, properties, news] = await Promise.all([getMarkets(), getProperties(), getNews()]);
  const PAGES: Array<Omit<SearchEntry, 'id'>> = [
    { kind: 'Page', title: 'Featured Property Opportunities', subtitle: 'Selected for your consideration', href: '/properties' },
    { kind: 'Page', title: 'Destinations', subtitle: 'Türkiye · UAE · United Kingdom · Greece', href: '/destinations' },
    { kind: 'Page', title: 'About Us', subtitle: 'International Property & Business Advisory', href: '/about' },
    { kind: 'Page', title: 'Our Expertise', subtitle: 'How we help buyers across borders', href: '/expertise' },
    { kind: 'Page', title: 'Partnerships', subtitle: 'Become a Partner', href: '/partnerships' },
    { kind: 'Page', title: 'News & Insights', subtitle: 'Market knowledge for better property decisions', href: '/news' },
    { kind: 'Page', title: 'Careers', subtitle: 'Register interest with the advisory team', href: '/careers' },
  ];
  return [
    ...properties.map<SearchEntry>((p) => ({
      id: `property-${p.slug}`,
      kind: 'Property',
      title: p.title,
      subtitle: `${p.city}, ${p.country} · ${p.stage}`,
      href: '/properties',
      image: p.images[0] || undefined,
    })),
    ...markets.map<SearchEntry>((m) => ({
      id: `market-${m.slug}`,
      kind: 'Market',
      title: m.label,
      subtitle: m.cities.length ? m.cities.join(' · ') : 'Coming soon — cities and availability confirmed on enquiry',
      href: `/destinations/${m.slug}`,
      image: m.heroImage || undefined,
    })),
    ...news.map<SearchEntry>((n) => ({
      id: `insight-${n.slug}`,
      kind: 'Insight',
      title: n.title,
      subtitle: n.category,
      href: `/news/${n.slug}`,
      image: n.heroImage || undefined,
    })),
    ...PAGES.map((p, i) => ({ ...p, id: `page-${i}` })),
  ];
}
