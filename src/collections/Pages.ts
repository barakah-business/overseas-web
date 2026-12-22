import type { CollectionConfig } from 'payload';
import { publicReadPublished, isAdminOrEditor } from './access';
import { afterChangeRevalidate, afterDeleteRevalidate } from './hooks';

export const Pages: CollectionConfig = {
  slug: 'pages',
  versions: { drafts: { autosave: true }, maxPerDoc: 25 },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', '_status'], group: 'Content' },
  access: { read: publicReadPublished, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: {
    afterChange: [afterChangeRevalidate('pages')],
    afterDelete: [afterDeleteRevalidate('pages')],
  },
  fields: [
    { name: 'title', type: 'text', required: true, index: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'home | about | expertise | partnerships | careers | contact | legal slugs' } },
    { name: 'heroEyebrow', type: 'text' },
    { name: 'heroTitle', type: 'text' },
    { name: 'heroBody', type: 'textarea' },
    { name: 'seoTitle', type: 'text' },
    { name: 'seoDescription', type: 'textarea' },
    {
      name: 'sections', type: 'blocks',
      blocks: [
        {
          slug: 'hero',
          labels: { singular: 'Hero', plural: 'Heroes' },
          fields: [
            { name: 'eyebrow', type: 'text' },
            { name: 'title', type: 'text' },
            { name: 'body', type: 'textarea' },
          ],
        },
        {
          slug: 'text',
          labels: { singular: 'Text section', plural: 'Text sections' },
          fields: [
            { name: 'heading', type: 'text' },
            { name: 'body', type: 'richText' },
          ],
        },
        {
          slug: 'cta',
          labels: { singular: 'Call to action', plural: 'Calls to action' },
          fields: [
            { name: 'heading', type: 'text' },
            { name: 'body', type: 'textarea' },
            { name: 'ctaLabel', type: 'text' },
            { name: 'ctaHref', type: 'text' },
          ],
        },
      ],
    },
  ],
};
