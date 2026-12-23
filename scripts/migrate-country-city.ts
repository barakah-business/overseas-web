/**
 * One-off, idempotent migration to the Country -> City -> Property model:
 *  1. Creates City records from each market's legacy `cities` array.
 *  2. Folds the former Dubai market under UAE: creates Dubai-area cities
 *     under UAE, reassigns Dubai properties/news to UAE, then removes the
 *     Dubai market record (its URL redirects to /destinations/uae).
 *  3. Links every property to its city (by name within its country),
 *     creating the city if needed, and defaults isActive=true.
 * Nothing is hard-deleted except the folded Dubai market record itself,
 * after reassignment. Re-running is a no-op. Existing admin edits to
 * property fields other than market/cityRel linkage are preserved.
 *
 * Usage (Coolify app terminal, after a Mongo backup):
 *   npm run migrate:country-city
 * Refuses NODE_ENV=production unless --allow-production is passed.
 */
import { getPayload } from 'payload';
import config from '../payload.config';

const slugify = (name: string) =>
  name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const UAE_EXTRA_CITIES = [
  'Dubai', 'Downtown Dubai', 'Dubai Marina', 'Palm Jumeirah', 'Business Bay',
  'JVC', 'Dubai Hills', 'Dubai Creek Harbour', 'Dubai South',
];

type PayloadClient = Awaited<ReturnType<typeof getPayload>>;
type Doc = Record<string, unknown>;

const relId = (v: unknown): string =>
  v && typeof v === 'object' ? String((v as Doc).id ?? '') : String(v ?? '');

async function ensureCity(payload: PayloadClient, countryId: string, name: string, order = 99): Promise<string> {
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
  console.log(`  + city “${name}”`);
  return (created as { id: string }).id;
}

async function main() {
  const allowProduction =
    process.argv.includes('--allow-production') || process.env.SEED_ALLOW_PRODUCTION === '1';
  if (process.env.NODE_ENV === 'production' && !allowProduction) {
    console.error('Refusing to run in production without --allow-production (take a Mongo backup first).');
    process.exit(1);
  }
  const payload = await getPayload({ config });

  const marketsRes = await payload.find({ collection: 'markets', limit: 100, depth: 0, overrideAccess: true });
  const markets = marketsRes.docs as Doc[];
  const bySlug = new Map(markets.map((m) => [String(m.slug), m]));
  const uae = bySlug.get('uae');
  const dubai = bySlug.get('dubai');
  if (!uae) throw new Error('UAE market not found — seed markets first (npm run db:seed).');
  const uaeId = String(uae.id);

  // 1) Cities from legacy arrays (+ Dubai areas under UAE).
  for (const m of markets) {
    if (String(m.slug) === 'dubai' || String(m.slug) === 'greece') continue;
    const legacy = Array.isArray(m.cities) ? (m.cities as unknown[]) : [];
    const names = legacy
      .map((c) => (typeof c === 'string' ? c : String((c as Doc)?.city ?? '')))
      .filter(Boolean);
    const all = [...new Set(String(m.slug) === 'uae' ? [...UAE_EXTRA_CITIES, ...names] : names)];
    for (const [i, name] of all.entries()) await ensureCity(payload, String(m.id), name, i);
  }
  if (dubai) {
    for (const [i, name] of UAE_EXTRA_CITIES.entries()) await ensureCity(payload, uaeId, name, i);
  }
  console.log('cities ensured');

  // 2) Link properties (fold Dubai -> UAE), default isActive.
  const props = await payload.find({ collection: 'properties', limit: 1000, depth: 0, overrideAccess: true });
  let linked = 0;
  for (const p of props.docs as Doc[]) {
    const pid = String(p.id);
    let marketId = relId(p.market);
    if (dubai && marketId === String(dubai.id)) marketId = uaeId;
    const cityName = String(p.city ?? '').trim();
    const patch: Record<string, unknown> = {};
    if (marketId && cityName) {
      const cityId = await ensureCity(payload, marketId, cityName);
      if (relId(p.cityRel) !== cityId) patch.cityRel = cityId;
    }
    if (relId(p.market) !== marketId) patch.market = marketId;
    if (p.isActive === undefined) patch.isActive = true;
    if (Object.keys(patch).length) {
      await payload.update({ collection: 'properties', id: pid, data: patch as never, overrideAccess: true });
      linked++;
    }
  }
  console.log(`properties linked/updated: ${linked}/${props.docs.length}`);

  // 3) News market rel Dubai -> UAE.
  if (dubai) {
    const newsRes = await payload.find({
      collection: 'news', where: { market: { equals: String(dubai.id) } }, limit: 100, depth: 0, overrideAccess: true,
    });
    for (const n of newsRes.docs as Doc[]) {
      await payload.update({
        collection: 'news', id: String(n.id), data: { market: uaeId } as never, overrideAccess: true,
      });
    }
    console.log(`news reassigned Dubai -> UAE: ${newsRes.docs.length}`);

    // 4) Remove the folded Dubai market record.
    await payload.delete({ collection: 'markets', id: String(dubai.id), overrideAccess: true });
    console.log('Dubai market removed (folded under UAE; /destinations/dubai redirects to /destinations/uae).');
  }

  console.log('Migration complete (idempotent — safe to re-run).');
  process.exit(0);
}

main().catch((err) => {
  console.error('Migration failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
