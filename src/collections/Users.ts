import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrEditor } from './access';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
const cookieSecure =
  process.env.PAYLOAD_COOKIE_SECURE === 'true'
    ? true
    : process.env.PAYLOAD_COOKIE_SECURE === 'false'
      ? false
      : siteUrl.startsWith('https://') && !siteUrl.includes('example.com') && !siteUrl.includes('localhost');

export const Users: CollectionConfig = {
  slug: 'users',
  // Secure cookie only on a real HTTPS origin: with the placeholder
  // https://example.com URL (or plain-http preview hosts) browsers drop
  // Secure cookies, so admin UI login appears to do nothing.
  auth: { cookies: { secure: cookieSecure } },
  admin: {
    useAsTitle: 'email',
    group: 'System',
    description: 'Admins can manage users; editors cannot.',
  },
  access: {
    // First-user creation is handled by Payload itself; afterwards admin-only.
    create: isAdmin,
    // Editors may list users only to assign form submissions; manage = admin-only.
    read: isAdminOrEditor,
    update: isAdmin,
    delete: isAdmin,
    admin: (({ req }: { req: { user?: unknown } }) => (req.user as { role?: string } | null)?.role === 'admin') as never,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      index: true,
    },
  ],
};
