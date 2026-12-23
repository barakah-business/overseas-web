/**
 * Seed MongoDB via Payload's Local API from the typed /data contracts.
 * Every seeded record is flagged isPlaceholder: true where the collection
 * supports it. Idempotent: records are matched by slug and updated.
 *
 * Run:  npm run seed   (requires MONGODB_URI + PAYLOAD_SECRET, see .env.example)
 */
import { getPayload } from 'payload';
import config from '../payload.config';
import { markets } from '../data/markets';
import { properties } from '../data/properties';
import { categories } from '../data/categories';
import { disciplines } from '../data/services';
import { buyerJourney } from '../data/journey';
import { resources } from '../data/resources';
import { news, articleTypeBySlug, destinationIdsBySlug } from '../data/news';
import { servicePrinciples } from '../data/content';
import { siteConfig } from '../config/site';

async function upsertBySlug(
  payload: Awaited<ReturnType<typeof getPayload>>,
  collection: 'markets' | 'properties' | 'news' | 'categories' | 'services' | 'journey-steps' | 'resources',
  slugField: string,
  slug: string,
  data: Record<string, unknown>,
) {
  const existing = await payload.find({
    collection,
    where: { [slugField]: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const doc = existing.docs[0] as { id: string } | undefined;
  if (doc) {
    await payload.update({ collection, id: doc.id, data: data as never, overrideAccess: true });
    return doc.id;
  }
  const created = await payload.create({ collection, data: data as never, overrideAccess: true });
  return (created as { id: string }).id;
}

const slugify = (name: string) =>
  name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Dubai's former areas, now cities under UAE (Dubai folded under UAE). */
const UAE_EXTRA_CITIES = [
  'Downtown Dubai', 'Dubai Marina', 'Palm Jumeirah', 'Business Bay',
  'JVC', 'Dubai Hills', 'Dubai Creek Harbour', 'Dubai South',
];

type PayloadClient = Awaited<ReturnType<typeof getPayload>>;

/** Create-if-missing city under a country; never overwrites an existing city. */
async function ensureCity(
  payload: PayloadClient,
  countryId: string,
  name: string,
  order: number,
): Promise<string> {
  const slug = slugify(name);
  const existing = await payload.find({
    collection: 'cities',
    where: { and: [{ country: { equals: countryId } }, { slug: { equals: slug } }] },
    limit: 1, depth: 0, overrideAccess: true,
  });
  const doc = existing.docs[0] as { id: string } | undefined;
  if (doc) return doc.id;
  const created = await payload.create({
    collection: 'cities',
    data: { name, slug, country: countryId, isActive: true, order } as never,
    overrideAccess: true,
  });
  return (created as { id: string }).id;
}

async function findBySlug(
  payload: PayloadClient,
  collection: 'markets' | 'properties',
  slug: string,
): Promise<string | null> {
  const res = await payload.find({
    collection, where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true,
  });
  const doc = res.docs[0] as { id: string } | undefined;
  return doc?.id ?? null;
}

async function main() {
  // Production guard: seeding overwrites CMS-managed content (never enquiries).
  // Require an explicit opt-in to run against production.
  const allowProduction =
    process.argv.includes('--allow-production') || process.env.SEED_ALLOW_PRODUCTION === '1';
  if (process.env.NODE_ENV === 'production' && !allowProduction) {
    console.error(
      'Refusing to seed in production. Re-run with --allow-production (or SEED_ALLOW_PRODUCTION=1) if this is intentional.',
    );
    process.exit(1);
  }
  const payload = await getPayload({ config });

  // Countries (markets) first — create-if-missing only, never overwrite
  // admin edits. Dubai is folded under UAE, so it is no longer a country.
  const marketIdBySlug = new Map<string, string>();
  for (const [i, m] of markets.entries()) {
    const existingId = await findBySlug(payload, 'markets', m.slug);
    if (existingId) {
      marketIdBySlug.set(m.slug, existingId);
      continue;
    }
    const id = await upsertBySlug(payload, 'markets', 'slug', m.slug, {
      label: m.label,
      slug: m.slug,
      status: m.status,
      cities: m.slug === 'greece' ? [] : m.cities.map((city) => ({ city })),
      summary: m.summary,
      heroImageUrl: m.heroImage,
      panelEyebrow: m.panelEyebrow,
      panelCopy: m.panelCopy,
      ctaLabel: m.ctaLabel,
      lat: m.lat,
      lng: m.lng,
      note: m.note,
      order: i,
    });
    marketIdBySlug.set(m.slug, id);
  }
  console.log(`countries: ${markets.length} ensured (existing records left untouched)`);

  // Cities under each country — create-if-missing only.
  let cityCount = 0;
  for (const m of markets) {
    const countryId = marketIdBySlug.get(m.slug);
    if (!countryId || m.slug === 'greece') continue;
    const names = [...new Set([...(m.slug === 'uae' ? UAE_EXTRA_CITIES : []), ...m.cities])];
    for (const [i, name] of names.entries()) {
      await ensureCity(payload, countryId, name, i);
      cityCount++;
    }
  }
  console.log(`cities: ${cityCount} ensured (existing records left untouched)`);

  // Sample properties: create-if-missing only, and never in production.
  if (process.env.NODE_ENV === 'production') {
    console.log('properties: skipped in production (sample properties are dev-only)');
  }
  for (const p of process.env.NODE_ENV === 'production' ? [] : properties) {
    const market = marketIdBySlug.get(p.marketId);
    if (!market) throw new Error(`seed: unknown marketId ${p.marketId} for ${p.slug}`);
    if (await findBySlug(payload, 'properties', p.slug)) continue; // never overwrite admin edits
    const cityRel = await ensureCity(payload, market, p.city, 99);
    await upsertBySlug(payload, 'properties', 'slug', p.slug, {
      cityRel,
      title: p.title,
      slug: p.slug,
      market,
      city: p.city,
      district: p.district,
      country: p.country,
      propertyType: p.propertyType,
      stage: p.stage,
      priceFrom: p.priceFrom,
      currency: p.currency,
      priceOnRequest: !(p.priceFrom != null && p.currency),
      unitMix: p.unitMix,
      areaRange: p.areaRange,
      summary: p.summary,
      images: p.images.map((url) => ({ imageUrl: url })),
      sellerOrDeveloper: p.sellerOrDeveloper,
      lastVerifiedAt: p.lastVerifiedAt ?? undefined,
      sourceStatus: p.sourceStatus,
      isPlaceholder: true,
      featured: Boolean(p.featured),
      _status: 'published',
    });
  }
  console.log(`properties: ${properties.length} seeded (all isPlaceholder)`);

  for (const [i, c] of categories.entries()) {
    await upsertBySlug(payload, 'categories', 'title', c.title, {
      title: c.title,
      description: c.description,
      imageUrl: c.image,
      order: i,
    });
  }
  for (const [i, s] of disciplines.entries()) {
    await upsertBySlug(payload, 'services', 'title', s.title, {
      title: s.title,
      description: s.description,
      order: i,
    });
  }
  for (const s of buyerJourney) {
    await upsertBySlug(payload, 'journey-steps', 'title', s.title, {
      number: s.number,
      title: s.title,
      description: s.description,
      order: s.number - 1,
    });
  }
  for (const [i, r] of resources.entries()) {
    await upsertBySlug(payload, 'resources', 'title', r.title, {
      title: r.title,
      description: r.description,
      pdfUrl: r.href ?? undefined,
      status: r.href ? 'approved' : 'on-request',
      order: i,
    });
  }
  console.log('categories/services/journey/resources seeded');

  for (const n of news) {
    const destSlug = (destinationIdsBySlug[n.slug] ?? [])[0];
    await upsertBySlug(payload, 'news', 'slug', n.slug, {
      title: n.title,
      slug: n.slug,
      date: n.date ?? undefined,
      excerpt: n.excerpt,
      heroImageUrl: n.heroImage,
      readingTime: n.readingTime,
      category: articleTypeBySlug[n.slug] ?? 'Destination articles',
      market: destSlug ? marketIdBySlug.get(destSlug) : undefined,
      isPlaceholder: true,
      _status: 'published',
    });
  }
  console.log(`news: ${news.length} seeded (all isPlaceholder)`);

  const formFields = {
    enquiry: ['fullName', 'email', 'phoneCountryCode', 'phone', 'countryOfInterest', 'enquiryPurpose', 'message', 'consentPrivacy', 'consentMarketing', 'honeypot', 'recaptchaToken', 'sourcePage'],
    contact: ['fullName', 'email', 'phoneCountryCode', 'phone', 'countryOfInterest', 'enquiryPurpose', 'message', 'consentPrivacy', 'consentMarketing', 'honeypot', 'recaptchaToken', 'sourcePage'],
    careers: ['fullName', 'email', 'phoneCountryCode', 'phone', 'countryOfInterest', 'enquiryPurpose', 'cvLink', 'message', 'consentPrivacy', 'honeypot', 'recaptchaToken', 'sourcePage'],
    partnership: ['fullName', 'email', 'phoneCountryCode', 'phone', 'companyName', 'countryOfInterest', 'enquiryPurpose', 'message', 'consentPrivacy', 'consentMarketing', 'honeypot', 'recaptchaToken', 'sourcePage'],
  } as const;
  for (const [formKey, fields] of Object.entries(formFields)) {
    const existing = await payload.find({ collection: 'form-definitions', where: { formKey: { equals: formKey } }, limit: 1, depth: 0, overrideAccess: true });
    const data = {
      formKey,
      title: formKey[0].toUpperCase() + formKey.slice(1),
      active: true,
      fields: fields.map((name) => ({ name, label: name, type: 'text', required: true })),
    };
    const doc = existing.docs[0] as { id: string } | undefined;
    if (doc) await payload.update({ collection: 'form-definitions', id: doc.id, data: data as never, overrideAccess: true });
    else await payload.create({ collection: 'form-definitions', data: data as never, overrideAccess: true });
  }
  console.log('form-definitions seeded');

  await payload.updateGlobal({
    slug: 'settings',
    data: {
      contact: { whatsappHref: siteConfig.brand.whatsappHref },
      publicName: 'Overseas Property & Business Consultants',
      workingName: 'Overseas Property & Business Consultants',
      features: {
        heroLoop: siteConfig.features.heroLoop,
        globe: siteConfig.features.globe,
        seasonalLayer: siteConfig.features.seasonalLayer,
        preloaderEnabled: siteConfig.features.preloader,
      },
      legalUrls: {
        privacyPolicy: '/privacy-policy',
        terms: '/terms',
        disclaimer: '/disclaimer',
        cookiePolicy: '/cookie-policy',
      },
      defaultSeo: { title: siteConfig.seo.title, description: siteConfig.seo.description },
      servicePrinciples: servicePrinciples.map((p) => ({ title: p.title, text: p.text })),
    } as never,
    overrideAccess: true,
  });
  console.log('settings global seeded');
  console.log('Seed complete. Records are placeholders — verify/replace in /admin before launch.');
  console.log('Placeholder content seeded (all flagged isPlaceholder where supported):');
  console.log(`  markets (${markets.length}): ${markets.map((m) => m.label).join(', ')}`);
  console.log(`  properties (${properties.length}): ${properties.map((pr) => pr.slug).join(', ')}`);
  console.log(`  news (${news.length}): ${news.map((n) => n.slug).join(', ')}`);
  console.log('  categories/services/journey-steps/resources: from /data contracts');
  console.log('  settings: brand defaults incl. WhatsApp link from config/site.ts');
  console.log('  form-submissions: NOT touched by seed (enquiries are never overwritten).');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
