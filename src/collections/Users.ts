import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrEditor } from './access';

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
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
