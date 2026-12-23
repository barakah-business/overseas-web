'use server';

/**
 * Authenticated admin actions for the Property Manager (Country -> City ->
 * Property). Same pattern as the form-submission actions: Payload auth via
 * request headers, admin/editor only, typed results, no leaked errors.
 * Collection afterChange hooks handle public-site revalidation.
 */
import { headers } from 'next/headers';
import { getPayloadClient, hasDatabaseConfig } from './payload';

type Result = { ok: true } | { ok: false; error: string };

async function requireStaff() {
  const payload = await getPayloadClient();
  const h = await headers();
  const { user } = await payload.auth({ headers: h });
  const role = (user as { role?: string } | null)?.role;
  if (!user || (role !== 'admin' && role !== 'editor')) return null;
  return { payload, user };
}

async function updateProperty(id: string, data: Record<string, unknown>): Promise<Result> {
  if (!hasDatabaseConfig()) return { ok: false, error: 'Database is not configured.' };
  if (!id) return { ok: false, error: 'Missing property id.' };
  const staff = await requireStaff().catch(() => null);
  if (!staff) return { ok: false, error: 'Not authorised.' };
  try {
    // Local API access control needs the user passed explicitly.
    await staff.payload.update({ collection: 'properties', id, data: data as never, overrideAccess: false, user: staff.user });
    return { ok: true };
  } catch (err) {
    console.error('[admin-actions] property update failed:', err instanceof Error ? err.message : err);
    return { ok: false, error: 'Update failed.' };
  }
}

/** Deactivate (hidden publicly, kept) or reactivate a property. */
export async function setPropertyActive(id: string, active: boolean): Promise<Result> {
  return updateProperty(id, { isActive: active });
}

/** Soft delete: sets deletedAt. Hidden publicly, restorable. */
export async function softDeleteProperty(id: string): Promise<Result> {
  return updateProperty(id, { deletedAt: new Date().toISOString() });
}

/** Restore a soft-deleted property (does not change its active flag). */
export async function restoreProperty(id: string): Promise<Result> {
  return updateProperty(id, { deletedAt: null });
}
