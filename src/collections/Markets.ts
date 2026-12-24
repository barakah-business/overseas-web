import type { CollectionConfig } from 'payload';
import { publicReadPublished, isAdminOrEditor } from './access';
import { afterChangeRevalidate, afterDeleteRevalidate } from './hooks';

export const Markets: CollectionConfig = {
  slug: 'markets',
  // Display-only rename: the collection/URLs stay "markets"; in the admin
  // this is the Country level of Country -> City -> Property.
  labels: { singular: 'Country', plural: 'Countries' },
  admin: { useAsTitle: 'label', defaultColumns: ['label', 'slug', 'order'], group: 'Countries & Cities' },
  access: { read: publicReadPublished, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: {
    afterChange: [afterChangeRevalidate('markets')],
    afterDelete: [afterDeleteRevalidate('markets')],
  },
  fields: [
    { name: 'label', type: 'text', required: true, index: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'Stable id used by the frontend (e.g. turkiye, greece). Do not rename after seeding.' } },
    {
      // Legacy city list, kept for seed/fallback data. Managed via the Cities
      // collection now; the public site derives city lists from active Cities
      // when present (see src/server/queries.ts getMarkets).
      name: 'cities', type: 'array', label: 'Cities (managed in Cities collection)',
      admin: { disabled: true, description: 'Managed in the Cities collection (grouped by country). Kept for seed/fallback parity only.' },
      fields: [{ name: 'city', type: 'text', required: true }],
    },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Hero image (Media)' },
    { name: 'heroImageUrl', type: 'text', label: 'Hero image URL (seed/stock fallback)' },
    { name: 'panelEyebrow', type: 'text', required: true },
    { name: 'panelCopy', type: 'textarea', required: true },
    { name: 'ctaLabel', type: 'text', required: true },
    { name: 'lat', type: 'number', required: true, label: 'Globe latitude (flagship city)' },
    { name: 'lng', type: 'number', required: true, label: 'Globe longitude' },
    { name: 'note', type: 'text', label: 'Globe tour note' },
    { name: 'order', type: 'number', required: true, defaultValue: 0, index: true },
    { name: 'inventoryCount', type: 'number', admin: { description: 'Only set when a verified count exists. UI renders nothing otherwise. Never fabricate.' } },
  ],
};
