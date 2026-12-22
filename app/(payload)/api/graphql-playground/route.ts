import config from '@payload-config';
import { GRAPHQL_PLAYGROUND_GET } from '@payloadcms/next/routes';

export const GET = (req: Request) => GRAPHQL_PLAYGROUND_GET(config)(req);
