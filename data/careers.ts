/**
 * Careers contract — typed vacancies (CMS-ready).
 *
 * No roles are open at the time of writing, so this list is intentionally
 * empty: the Careers page renders its empty state and speculative
 * application form instead of invented roles, cities or departments.
 * Add records here (with a real marketId from @/data/markets) when roles
 * are supplied; each record can then emit a JobPosting JSON-LD node.
 */
export interface Vacancy {
  id: string;
  title: string;
  /** Department/team label as supplied, if any. */
  department?: string;
  /** Market the role is based in (id from @/data/markets). */
  marketId: string;
  /** Factual role summary as supplied. */
  summary: string;
}

export const vacancies: Vacancy[] = [];
