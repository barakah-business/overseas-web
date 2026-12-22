import type { GlobalConfig } from 'payload';
import { isAdminOrEditor, isAdmin } from './access';
import { afterChangeRevalidate } from './hooks';

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Site Settings',
  admin: { group: 'System' },
  access: { read: isAdminOrEditor, update: isAdmin },
  hooks: { afterChange: [afterChangeRevalidate('settings') as never] },
  fields: [
    { name: 'publicName', type: 'text', required: true, defaultValue: 'Overseas Property & Business Consultants' },
    { name: 'workingName', type: 'text', required: true, defaultValue: 'Overseas Property & Business Consultants' },
    { name: 'legalName', type: 'text', admin: { description: 'Optional. Supplied by client only — never rendered until provided.' } },
    {
      name: 'contact', type: 'group',
      fields: [
        { name: 'phone', type: 'text', admin: { description: 'Only if supplied by the client.' } },
        { name: 'email', type: 'email', admin: { description: 'Only if supplied by the client.' } },
        { name: 'whatsappHref', type: 'text', admin: { description: 'Only if a verified number is supplied (link, never a number on its own).' } },
        { name: 'address', type: 'text', admin: { description: 'Only if supplied by the client.' } },
      ],
    },
    {
      name: 'socials', type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
      ],
    },
    {
      name: 'legalUrls', type: 'group',
      fields: [
        { name: 'privacyPolicy', type: 'text', defaultValue: '/privacy-policy' },
        { name: 'terms', type: 'text', defaultValue: '/terms' },
        { name: 'disclaimer', type: 'text', defaultValue: '/disclaimer' },
        { name: 'cookiePolicy', type: 'text', defaultValue: '/cookie-policy' },
      ],
    },
    {
      name: 'features', type: 'group',
      fields: [
        { name: 'heroLoop', type: 'checkbox', defaultValue: true },
        { name: 'globe', type: 'checkbox', defaultValue: true },
        { name: 'seasonalLayer', type: 'checkbox', defaultValue: false },
        { name: 'preloaderEnabled', type: 'checkbox', defaultValue: true },
      ],
    },
    {
      name: 'defaultSeo', type: 'group',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
      ],
    },
    {
      name: 'servicePrinciples', type: 'array',
      admin: { description: 'The four H04 service principles (no statistics are published until verified figures exist).' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea', required: true },
      ],
    },
  ],
};
