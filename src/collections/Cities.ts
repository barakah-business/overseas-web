import { ValidationError } from 'payload';
import type { CollectionBeforeDeleteHook, CollectionBeforeValidateHook, CollectionConfig } from 'payload';
import { isAdmin, isAdminOrEditor } from './access';
import { afterChangeRevalidate, afterDeleteRevalidate } from './hooks';

export const slugifyCityName = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const relId = (v: unknown): string =>
  v && typeof v === 'object' ? String((v as { id?: string }).id ?? '') : String(v ?? '');

/**
 * Duplicate rule: no two cities with the same (country, slug) — and, by
 * slug derivation, no case/ punctuation variants of the same name either.
 */
const validateCity: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!data) return data;
  const name = String(data.name ?? '').trim();
  if (!name) throw new Error('City name is required.');
  if (!data.slug) data.slug = slugifyCityName(name);
  const countryId = relId(data.country ?? originalDoc?.country);
  if (!countryId) throw new Error('City must belong to a country.');
  const slug = slugifyCityName(String(data.slug));
  data.slug = slug;
  const clash = await req.payload.find({
    collection: 'cities',
    where: { and: [{ country: { equals: countryId } }, { slug: { equals: slug } }] },
    limit: 5,
    depth: 0,
    overrideAccess: false,
  });
  const other = clash.docs.find((d) => String((d as { id: string }).id) !== String(originalDoc?.id ?? ''));
  if (other) {
    throw new ValidationError({
      collection: 'cities',
      errors: [{ label: 'Name', message: `A city named “${name}” already exists in this country. City names must be unique per country.`, path: 'name' }],
    });
  }
  return data;
};

const preventDeleteWithProperties: CollectionBeforeDeleteHook = async ({ id, req }) => {
  if (!id) return;
  const props = await req.payload.find({
    collection: 'properties',
    where: { cityRel: { equals: id } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (props.docs.length > 0) {
    throw new Error(
      'This city still has properties linked to it. Reassign or remove those properties first (deactivate the city instead if you only want to hide it).',
    );
  }
};

export const Cities: CollectionConfig = {
  slug: 'cities',
  labels: { singular: 'City', plural: 'Cities' },
  indexes: [{ fields: ['country', 'slug'], unique: true }],
  admin: {
    useAsTitle: 'name',
    group: 'Countries & Cities',
    defaultColumns: ['name', 'country', 'isActive', 'order'],
    description: 'Cities under each country. Deactivating a city hides its properties from the public site without changing their own status.',
  },
  access: {
    // Public (signed-out) reads only see active cities; staff see all.
    read: ({ req: { user } }) => (user ? true : { isActive: { equals: true } }),
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [validateCity],
    beforeDelete: [preventDeleteWithProperties],
    afterChange: [afterChangeRevalidate('cities')],
    afterDelete: [afterDeleteRevalidate('cities')],
  },
  fields: [
    { name: 'name', type: 'text', required: true, index: true },
    {
      name: 'slug', type: 'text', required: true, index: true,
      admin: { description: 'Auto-generated from the name; unique within its country.' },
    },
    { name: 'country', type: 'relationship', relationTo: 'markets', required: true, index: true, label: 'Country' },
    { name: 'isActive', type: 'checkbox', defaultValue: true, index: true, label: 'Active (visible on public site)' },
    { name: 'order', type: 'number', defaultValue: 0, index: true },
  ],
};
