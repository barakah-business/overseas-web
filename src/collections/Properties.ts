import type { CollectionConfig, CollectionBeforeValidateHook } from 'payload';
import { isAdmin, isAdminOrEditor } from './access';

const isAdminSafe = isAdmin;
import { afterChangeRevalidate, afterDeleteRevalidate } from './hooks';

export const PROPERTY_TYPES = [
  'Residential',
  'Waterfront & Lifestyle',
  'Luxury',
  'Commercial',
  'Off-Plan & New Launches',
  'Rental Investment',
] as const;

export const PROPERTY_STAGES = [
  'New Launches',
  'Off-Plan',
  'Under Development',
  'Ready to Move',
  'Completed',
  'Resale',
] as const;

const validateProperty: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!data) return data;
  // Partial updates (e.g. admin activate/deactivate actions) only carry the
  // changed fields — validate against the merged document.
  const merged: Record<string, unknown> = { ...(originalDoc ?? {}), ...data };
  const marketRaw = merged.market;
  const marketId = typeof marketRaw === 'object' && marketRaw ? String((marketRaw as { id?: string }).id ?? '') : String(marketRaw ?? '');
  if (marketId && req.payload) {
    const market = await req.payload.findByID({ collection: 'markets', id: marketId, depth: 0 }).catch(() => null);
    if (market && (market as { status?: string }).status === 'coming-soon') {
      throw new Error('A property cannot reference a coming-soon market (Greece). Properties may only reference live markets.');
    }
    if (market && String((market as { slug?: string }).slug ?? '') === 'greece') {
      throw new Error('Greece is coming-soon: no properties may reference Greece as a market.');
    }
  }
  // City (if linked) must belong to the property's country/market.
  const cityRelRaw = merged.cityRel;
  const cityId =
    cityRelRaw && typeof cityRelRaw === 'object'
      ? String((cityRelRaw as { id?: string }).id ?? '')
      : String(cityRelRaw ?? '');
  if (cityId && req.payload) {
    const city = await req.payload.findByID({ collection: 'cities', id: cityId, depth: 0 }).catch(() => null);
    if (city) {
      const cityCountry = (city as { country?: unknown }).country;
      const cityCountryId =
        cityCountry && typeof cityCountry === 'object'
          ? String((cityCountry as { id?: string }).id ?? '')
          : String(cityCountry ?? '');
      if (marketId && cityCountryId && cityCountryId !== marketId) {
        throw new Error('The selected city belongs to a different country than the property market.');
      }
    }
  }
  const hasPrice = merged.priceFrom != null && merged.priceFrom !== '' && Boolean(merged.currency);
  if (hasPrice && merged.priceOnRequest) {
    throw new Error('Set either a verified priceFrom + currency, or priceOnRequest = true — not both.');
  }
  if (!merged.priceOnRequest && !merged.lastVerifiedAt && merged.sourceStatus !== 'subject-to-confirmation') {
    throw new Error('When priceOnRequest is false and lastVerifiedAt is empty, sourceStatus must be "subject-to-confirmation".');
  }
  return data;
};

export const Properties: CollectionConfig = {
  slug: 'properties',
  versions: { drafts: { autosave: true }, maxPerDoc: 25 },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'market', 'cityRel', 'stage', 'isActive', 'deletedAt', 'sourceStatus', 'isPlaceholder'], group: 'Countries & Cities' },
  access: {
    // Public reads: published only, and not deactivated / soft-deleted.
    // Signed-in staff see drafts, inactive and removed items (for restore).
    read: (({ req: { user } }: { req: { user?: unknown } }) =>
      user
        ? true
        : {
            and: [
              { _status: { equals: 'published' } },
              { isActive: { not_equals: false } },
              { deletedAt: { exists: false } },
            ],
          }) as never,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    // Hard delete is admin-only; the admin UI's Remove action soft-deletes.
    delete: isAdminSafe,
  },
  hooks: {
    beforeValidate: [validateProperty],
    afterChange: [afterChangeRevalidate('properties')],
    afterDelete: [afterDeleteRevalidate('properties')],
  },
  fields: [
    { name: 'title', type: 'text', required: true, index: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'market', type: 'relationship', relationTo: 'markets', required: true, index: true, label: 'Country' },
    {
      name: 'cityRel', type: 'relationship', relationTo: 'cities', index: true, label: 'City',
      admin: { description: 'City within the selected country. Deactivating the city hides this property publicly.' },
      filterOptions: (({ data }: { data?: { market?: unknown } }) => {
        const m = data?.market;
        const marketId = m && typeof m === 'object' ? String((m as { id?: string }).id ?? '') : m ? String(m) : '';
        return marketId ? { country: { equals: marketId } } : true;
      }) as never,
    },
    { name: 'city', type: 'text', required: true },
    { name: 'district', type: 'text' },
    { name: 'country', type: 'text', required: true },
    { name: 'propertyType', type: 'select', required: true, options: PROPERTY_TYPES.map((v) => ({ label: v, value: v })) },
    { name: 'stage', type: 'select', required: true, options: PROPERTY_STAGES.map((v) => ({ label: v, value: v })) },
    { name: 'priceFrom', type: 'number', admin: { description: 'Only when verified. Leave empty and set priceOnRequest otherwise.' } },
    {
      name: 'currency', type: 'select',
      options: ['AED', 'GBP', 'TRY', 'EUR', 'USD'].map((v) => ({ label: v, value: v })),
    },
    { name: 'priceOnRequest', type: 'checkbox', defaultValue: true, index: true },
    { name: 'unitMix', type: 'text', required: true },
    { name: 'areaRange', type: 'text', required: true },
    { name: 'summary', type: 'textarea', required: true },
    {
      name: 'images', type: 'array', label: 'Images (first = primary, second = hover)',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media' },
        { name: 'imageUrl', type: 'text', label: 'Image URL (seed/stock fallback)' },
        { name: 'alt', type: 'text' },
      ],
    },
    { name: 'sellerOrDeveloper', type: 'text' },
    { name: 'lastVerifiedAt', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
    {
      name: 'sourceStatus', type: 'select', required: true, defaultValue: 'subject-to-confirmation', index: true,
      options: [
        { label: 'Verified', value: 'verified' },
        { label: 'Subject to confirmation', value: 'subject-to-confirmation' },
      ],
    },
    { name: 'isPlaceholder', type: 'checkbox', defaultValue: false, index: true, admin: { description: 'Seed/placeholder records stay visibly flagged until replaced with verified data.' } },
    { name: 'featured', type: 'checkbox', defaultValue: false, index: true },
    { name: 'isActive', type: 'checkbox', defaultValue: true, index: true, label: 'Active (visible on public site)', admin: { description: 'Deactivated properties are hidden from the public site but kept and restorable.' } },
    { name: 'deletedAt', type: 'date', index: true, label: 'Removed (soft delete)', admin: { description: 'Set when removed via the Property Manager. Removed items are hidden publicly and can be restored; leave empty to restore manually.', date: { pickerAppearance: 'dayAndTime' } } },
  ],
};
