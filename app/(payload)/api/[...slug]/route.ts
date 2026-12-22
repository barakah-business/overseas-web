import config from '@payload-config';
import { REST_DELETE, REST_GET, REST_OPTIONS, REST_PATCH, REST_POST, REST_PUT } from '@payloadcms/next/routes';

export const GET = (req: Request, ctx: { params: Promise<{ slug: string[] }> }) =>
  REST_GET(config)(req, ctx);
export const POST = (req: Request, ctx: { params: Promise<{ slug: string[] }> }) =>
  REST_POST(config)(req, ctx);
export const PATCH = (req: Request, ctx: { params: Promise<{ slug: string[] }> }) =>
  REST_PATCH(config)(req, ctx);
export const PUT = (req: Request, ctx: { params: Promise<{ slug: string[] }> }) =>
  REST_PUT(config)(req, ctx);
export const DELETE = (req: Request, ctx: { params: Promise<{ slug: string[] }> }) =>
  REST_DELETE(config)(req, ctx);
export const OPTIONS = (req: Request, ctx: { params: Promise<{ slug: string[] }> }) =>
  REST_OPTIONS(config)(req, ctx);
