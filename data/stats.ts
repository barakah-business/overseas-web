/**
 * Stats contract — intentionally NOT seeded with publishable numbers.
 *
 * PAGE 01 H04 lists these placeholder definitions (do not publish invented figures):
 * - [XX]+ Properties marketed or transactions facilitated — use only a documented figure and define what is counted.
 * - [XX]+ Countries represented by clients — count only verified client origin countries.
 * - 4     Featured destination markets — Türkiye, UAE, United Kingdom and Greece.
 * - [XX]+ Developer and professional relationships — include only active, permissioned partnerships.
 *
 * Rule (H04/H03/A03): if no auditable numbers exist yet, replace the module
 * with four service principles rather than invented statistics. The HOME H04
 * section follows this rule and renders service principles from
 * `@/data/content` (servicePrinciples). Once verified figures are supplied,
 * add records here and switch the module to render them (marked data-placeholder="true"
 * until verified).
 */
export interface StatContract {
  id: string;
  value: string; // e.g. "[XX]+" placeholder or a verified figure string
  label: string;
  sourceStatus: 'placeholder' | 'verified';
}

export const stats: StatContract[] = [];
