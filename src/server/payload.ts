import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import type { Payload } from 'payload';

let cached: Promise<Payload> | null = null;

/** DB-backed reads/writes are only attempted when the Coolify env is present. */
export const hasDatabaseConfig = () =>
  Boolean(process.env.MONGODB_URI && process.env.PAYLOAD_SECRET);

export const getMediaDir = () =>
  process.env.MEDIA_DIR ? path.resolve(process.env.MEDIA_DIR) : path.resolve(process.cwd(), 'media');

/** Local-volume storage is "configured" when MEDIA_DIR exists and is writable. */
export const isStorageConfigured = () => {
  try {
    const dir = getMediaDir();
    fs.mkdirSync(dir, { recursive: true });
    fs.accessSync(dir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
};

export async function getPayloadClient(): Promise<Payload> {
  if (!cached) {
    cached = (async () => {
      const [{ getPayload }, config] = await Promise.all([
        import('payload'),
        import('@payload-config').then((m) => m.default),
      ]);
      return getPayload({ config });
    })();
  }
  return cached;
}
