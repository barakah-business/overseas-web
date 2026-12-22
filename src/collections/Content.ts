import type { CollectionConfig } from 'payload';
import { anyone, isAdminOrEditor } from './access';
import { afterChangeRevalidate, afterDeleteRevalidate } from './hooks';

const hooksFor = (slug: string): CollectionConfig['hooks'] => ({
  afterChange: [afterChangeRevalidate(slug)],
  afterDelete: [afterDeleteRevalidate(slug)],
});
const accessFor = (): CollectionConfig['access'] => ({
  read: anyone,
  create: isAdminOrEditor,
  update: isAdminOrEditor,
  delete: isAdminOrEditor,
});

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'title', group: 'Content' },
  access: accessFor(),
  hooks: hooksFor('categories'),
  fields: [
    { name: 'title', type: 'text', required: true, index: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'imageUrl', type: 'text', label: 'Image URL (seed/stock fallback)' },
    { name: 'order', type: 'number', required: true, defaultValue: 0, index: true },
  ],
};

export const Services: CollectionConfig = {
  slug: 'services',
  admin: { useAsTitle: 'title', group: 'Content' },
  access: accessFor(),
  hooks: hooksFor('services'),
  fields: [
    { name: 'title', type: 'text', required: true, index: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'icon', type: 'text', label: 'Icon key (lucide name, optional)' },
    { name: 'order', type: 'number', required: true, defaultValue: 0, index: true },
  ],
};

export const JourneySteps: CollectionConfig = {
  slug: 'journey-steps',
  admin: { useAsTitle: 'title', group: 'Content' },
  access: accessFor(),
  hooks: hooksFor('journey-steps'),
  fields: [
    { name: 'number', type: 'number', required: true, index: true },
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'order', type: 'number', required: true, defaultValue: 0, index: true },
  ],
};

export const Resources: CollectionConfig = {
  slug: 'resources',
  admin: { useAsTitle: 'title', group: 'Content' },
  access: accessFor(),
  hooks: hooksFor('resources'),
  fields: [
    { name: 'title', type: 'text', required: true, index: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'coverImage', type: 'upload', relationTo: 'media' },
    { name: 'pdfFile', type: 'upload', relationTo: 'media', label: 'PDF (Media) — only approved files are linked' },
    { name: 'pdfUrl', type: 'text', label: 'PDF URL fallback (seed)' },
    {
      name: 'status', type: 'select', required: true, defaultValue: 'pending', index: true,
      options: [
        { label: 'Approved', value: 'approved' },
        { label: 'Pending', value: 'pending' },
        { label: 'On request', value: 'on-request' },
      ],
    },
    { name: 'order', type: 'number', required: true, defaultValue: 0, index: true },
  ],
};

export const FormDefinitions: CollectionConfig = {
  slug: 'form-definitions',
  admin: { useAsTitle: 'title', group: 'Forms' },
  access: { read: isAdminOrEditor, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  fields: [
    { name: 'formKey', type: 'text', required: true, unique: true, index: true, admin: { description: 'enquiry | contact | careers | partnership' } },
    { name: 'title', type: 'text', required: true },
    {
      name: 'fields', type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
        {
          name: 'type', type: 'select', required: true, defaultValue: 'text',
          options: ['text', 'email', 'tel', 'select', 'textarea', 'checkbox', 'url'].map((v) => ({ label: v, value: v })),
        },
        { name: 'required', type: 'checkbox', defaultValue: false },
        { name: 'options', type: 'text', admin: { description: 'Comma-separated (for select fields)' } },
      ],
    },
    { name: 'active', type: 'checkbox', required: true, defaultValue: true, index: true },
  ],
};
