import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

/**
 * Serves CMS uploads from the local persistent volume (MEDIA_DIR;
 * /app/media in production, ./media in dev) at same-origin /media/….
 * GET only. Path traversal is rejected; only an allowlist of image/PDF
 * extensions is served. Filenames are original (not content-hashed), so
 * caching is short-lived with ETag revalidation.
 */
export const dynamic = 'force-dynamic';

const CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
};

function mediaRoot(): string {
  return process.env.MEDIA_DIR
    ? path.resolve(process.env.MEDIA_DIR)
    : path.resolve(process.cwd(), 'media');
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const segments = (await params).path ?? [];

  for (const seg of segments) {
    if (
      !seg ||
      seg === '.' ||
      seg === '..' ||
      seg.includes('..') ||
      seg.includes('/') ||
      seg.includes('\\') ||
      seg.includes('\0')
    ) {
      return new Response('Not found', { status: 404 });
    }
  }

  const root = mediaRoot();
  const filePath = path.resolve(root, ...segments);
  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    return new Response('Not found', { status: 404 });
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = CONTENT_TYPES[ext];
  if (!contentType) return new Response('Not found', { status: 404 });

  let stats;
  try {
    stats = await stat(filePath);
  } catch {
    return new Response('Not found', { status: 404 });
  }
  if (!stats.isFile()) return new Response('Not found', { status: 404 });

  const etag = `"${stats.size}-${Math.floor(stats.mtimeMs)}"`;
  if (req.headers.get('if-none-match') === etag) {
    return new Response(null, {
      status: 304,
      headers: { ETag: etag, 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' },
    });
  }

  const data = await readFile(filePath);
  return new Response(data, {
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(stats.size),
      ETag: etag,
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
