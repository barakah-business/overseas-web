import type { CollectionConfig } from 'payload';
import { isAdminOrEditor, isAdmin, nobody } from './access';

/**
 * Form submissions are written ONLY by Server Actions via the Payload
 * Local API (overrideAccess) after Zod + honeypot + reCAPTCHA checks.
 * Public REST create is denied so the spam checks cannot be bypassed.
 */
export const FormSubmissions: CollectionConfig = {
  slug: 'form-submissions',
  admin: {
    useAsTitle: 'ticketNumber',
    defaultColumns: ['ticketNumber', 'fullName', 'email', 'countryOfInterest', 'enquiryPurpose', 'status', 'createdAt'],
    group: 'Forms',
    description: 'Use the custom “Form Submissions” view in the sidebar for filtering, assignment and CSV export.',
  },
  access: {
    create: nobody,
    read: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    { name: 'formKey', type: 'text', required: true, index: true, admin: { description: 'enquiry | contact | careers | partnership' } },
    { name: 'ticketNumber', type: 'text', required: true, unique: true, index: true },
    { name: 'fullName', type: 'text', required: true },
    { name: 'email', type: 'email', index: true, admin: { description: 'Optional on enquiry forms.' } },
    { name: 'phoneCountryCode', type: 'text' },
    { name: 'phone', type: 'text', required: true },
    { name: 'countryOfInterest', type: 'text', index: true },
    { name: 'enquiryPurpose', type: 'text', index: true },
    { name: 'companyName', type: 'text', label: 'Company (partnerships)' },
    { name: 'cvLink', type: 'text', label: 'Link to CV / portfolio (no file upload unless storage is configured)' },
    { name: 'attachment', type: 'upload', relationTo: 'media', label: 'Attachment (Media, storage-backed only)' },
    { name: 'message', type: 'textarea', required: true },
    { name: 'consentPrivacy', type: 'checkbox', required: true, defaultValue: false },
    { name: 'consentAt', type: 'date', index: true, admin: { description: 'Timestamp of privacy consent, recorded at submission.' } },
    { name: 'consentMarketing', type: 'checkbox', defaultValue: false },
    { name: 'honeypot', type: 'text', admin: { hidden: true } },
    { name: 'recaptchaScore', type: 'number' },
    { name: 'sourcePage', type: 'text', index: true },
    {
      name: 'status', type: 'select', required: true, defaultValue: 'new', index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Closed', value: 'closed' },
      ],
    },
    { name: 'assignedTo', type: 'relationship', relationTo: 'users', index: true },
  ],
};
