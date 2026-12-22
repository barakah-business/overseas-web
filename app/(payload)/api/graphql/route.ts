import config from '@payload-config';
import { GRAPHQL_POST, GRAPHQL_PLAYGROUND_GET } from '@payloadcms/next/routes';

export const POST = (req: Request) => GRAPHQL_POST(config)(req);
export const GET = (req: Request) => GRAPHQL_PLAYGROUND_GET(config)(req);
