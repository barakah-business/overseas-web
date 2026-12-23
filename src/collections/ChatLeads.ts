import type { CollectionConfig } from 'payload';
import { isAdmin, nobody } from './access';

/**
 * Chat leads (web-preview WhatsApp assistant). Written ONLY by the chat
 * Server Action (Local API, overrideAccess) after Zod validation + rate
 * limiting — public REST create is denied, same pattern as form-submissions.
 * Read/delete: admins only (per client requirement: visible to admins only).
 */
export const ChatLeads: CollectionConfig = {
  slug: 'chat-leads',
  admin: {
    useAsTitle: 'ticketNumber',
    defaultColumns: ['ticketNumber', 'fullName', 'phone', 'score', 'status', 'createdAt'],
    group: 'Forms',
    description: 'Leads from the (preview) WhatsApp-style chat. Admin-only visibility.',
  },
  access: {
    create: nobody,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'ticketNumber', type: 'text', required: true, unique: true, index: true },
    { name: 'channel', type: 'text', required: true, defaultValue: 'web-preview', index: true },
    { name: 'fullName', type: 'text' },
    { name: 'phoneCountryCode', type: 'text' },
    { name: 'phone', type: 'text', index: true },
    { name: 'consentChat', type: 'checkbox', defaultValue: false },
    { name: 'consentAt', type: 'date', index: true },
    { name: 'answers', type: 'json', admin: { description: 'Full structured answers from the chat flow.' } },
    {
      name: 'score', type: 'select', required: true, defaultValue: 'cold', index: true,
      options: [
        { label: 'Hot', value: 'hot' },
        { label: 'Warm', value: 'warm' },
        { label: 'Cold', value: 'cold' },
      ],
    },
    {
      name: 'status', type: 'select', required: true, defaultValue: 'new', index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Closed', value: 'closed' },
      ],
    },
    { name: 'sourcePage', type: 'text', index: true },
    { name: 'sourceFormTicket', type: 'text', admin: { description: 'Enquiry ticket when the chat followed a form submission.' } },
  ],
};
