import type { CollectionConfig } from 'payload';
import { publicReadPublished, isAdminOrEditor } from './access';
import { afterChangeRevalidate, afterDeleteRevalidate } from './hooks';

export const NEWS_CATEGORIES = [
  'Market updates',
  'Buyer guides',
  'Destination articles',
  'Investment explainers',
] as const;

export const News: CollectionConfig = {
  slug: 'news',
  versions: { drafts: { autosave: true }, maxPerDoc: 25 },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'date', '_status', 'isPlaceholder'], group: 'Content' },
  access: { read: publicReadPublished, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: {
    afterChange: [afterChangeRevalidate('news')],
    afterDelete: [afterDeleteRevalidate('news')],
  },
  fields: [
    { name: 'title', type: 'text', required: true, index: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'date', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' }, description: 'Leave empty for placeholders — never invent a date.' } },
    { name: 'excerpt', type: 'textarea', required: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'heroImageUrl', type: 'text', label: 'Hero image URL (seed/stock fallback)' },
    { name: 'readingTime', type: 'text', defaultValue: 'TBD' },
    {
      name: 'category', type: 'select', required: true, index: true,
      options: NEWS_CATEGORIES.map((v) => ({ label: v, value: v })),
    },
    { name: 'market', type: 'relationship', relationTo: 'markets', index: true, admin: { description: 'Optional destination this insight belongs to.' } },
    { name: 'body', type: 'richText', label: 'Body (rich text)' },
    { name: 'authorName', type: 'text' },
    { name: 'authorRole', type: 'text' },
    { name: 'authorBio', type: 'textarea' },
    { name: 'isPlaceholder', type: 'checkbox', defaultValue: false, index: true },
  ],
};
