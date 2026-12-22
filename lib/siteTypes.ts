/**
 * Canonical frontend shapes. Type-only re-exports of the seed contracts in
 * /data — pages/components import types from here, never runtime data.
 * Runtime values come from src/server/queries.ts (Payload Local API,
 * falling back to the /data seed source only before the DB is seeded).
 */
export type { Market, MarketStatus } from '@/data/markets';
export type { PropertyOpportunity, PropertyCategory, PropertySourceStatus } from '@/data/properties';
export type { CategoryInfo } from '@/data/categories';
export type { ServiceDiscipline } from '@/data/services';
export type { JourneyStep } from '@/data/journey';
export type { Resource } from '@/data/resources';
export type { NewsRecord, ArticleType } from '@/data/news';
export type { Vacancy } from '@/data/careers';
