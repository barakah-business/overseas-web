/**
 * Create the first admin user (or an additional one).
 * Usage:
 *   FIRST_ADMIN_EMAIL=you@example.com FIRST_ADMIN_PASSWORD='…' FIRST_ADMIN_NAME='Your Name' npm run create-admin
 * or: npm run create-admin -- --email you@example.com --password '…' --name 'Your Name'
 * Never commit real credentials; set them only in your shell / Coolify env.
 */
import { getPayload } from 'payload';
import config from '../payload.config';

function arg(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const email = (arg('--email') || process.env.FIRST_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = arg('--password') || process.env.FIRST_ADMIN_PASSWORD || '';
  const name = (arg('--name') || process.env.FIRST_ADMIN_NAME || 'Admin').trim();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error('Set FIRST_ADMIN_EMAIL (or --email) to a valid email.');
  }
  if (password.length < 8) {
    throw new Error('Set FIRST_ADMIN_PASSWORD (or --password) to at least 8 characters.');
  }
  const payload = await getPayload({ config });
  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) {
    console.log(`User ${email} already exists — nothing created.`);
    process.exit(0);
  }
  await payload.create({
    collection: 'users',
    data: { email, password, name, role: 'admin' } as never,
    overrideAccess: true,
  });
  console.log(`Admin user created: ${email}. Sign in at /admin.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('create-admin failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
