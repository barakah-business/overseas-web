import type { CollectionConfig, CollectionBeforeValidateHook } from 'payload';
import { publicReadPublished, isAdminOrEditor } from './access';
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

const validateProperty: CollectionBeforeValidateHook = async ({ data, req }) => {
  if (!data) return data;
  const marketId = typeof data.market === 'object' && data.market ? String((data.market as { id?: string }).id ?? '') : String(data.market ?? '');
  if (marketId && req.payload) {
    const market = await req.payload.findByID({ collection: 'markets', id: marketId, depth: 0 }).catch(() => null);
    if (market && (market as { status?: string }).status === 'coming-soon') {
      throw new Error('A property cannot reference a coming-soon market (Greece). Properties may only reference live markets.');
    }
    if (market && String((market as { slug?: string }).slug ?? '') === 'greece') {
      throw new Error('Greece is coming-soon: no properties may reference Greece as a market.');
    }
  }
  const hasPrice = data.priceFrom != null && data.priceFrom !== '' && Boolean(data.currency);
  if (hasPrice && data.priceOnRequest) {
    throw new Error('Set either a verified priceFrom + currency, or priceOnRequest = true — not both.');
  }
  if (!data.priceOnRequest && !data.lastVerifiedAt && data.sourceStatus !== 'subject-to-confirmation') {
    throw new Error('When priceOnRequest is false and lastVerifiedAt is empty, sourceStatus must be "subject-to-confirmation".');
  }
  return data;
};

export const Properties: CollectionConfig = {
  slug: 'properties',
  versions: { drafts: { autosave: true }, maxPerDoc: 25 },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'market', 'stage', 'sourceStatus', 'isPlaceholder'], group: 'Content' },
  access: { read: publicReadPublished, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: {
    beforeValidate: [validateProperty],
    afterChange: [afterChangeRevalidate('properties')],
    afterDelete: [afterDeleteRevalidate('properties')],
  },
  fields: [
    { name: 'title', type: 'text', required: true, index: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'market', type: 'relationship', relationTo: 'markets', required: true, index: true },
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
  ],
};
