/**
 * Shareable showcase pages: one clean page per dashboard, for sending directly
 * to someone. No CV, no contact CTA, no availability wording, no site nav,
 * noindex. Entries are added as each project's data section is finished.
 */

export type ShowcaseExplorer = 'car-sales' | 'coffee' | 'pizza' | 'bike' | 'superstore' | 'none';

export type ShowcaseEntry = {
  /** route slug: /showcase/<slug> */
  slug: string;
  /** matching entry in content/projects.ts (title, narrative, shots, stats) */
  projectSlug: string;
  explorer: ShowcaseExplorer;
};

export const showcaseEntries: ShowcaseEntry[] = [
  {slug: 'car-sales-analysis', projectSlug: 'car-sales-analysis', explorer: 'car-sales'},
  {slug: 'coffee-shop-sales-analysis', projectSlug: 'coffee-shop-sales-analysis', explorer: 'coffee'},
  {slug: 'bike-sales-analysis', projectSlug: 'bike-sales-analysis', explorer: 'bike'},
  {slug: 'pizza-sales-analysis', projectSlug: 'pizza-sales-analysis', explorer: 'pizza'},
  {slug: 'sales-dashboard', projectSlug: 'sales-dashboard', explorer: 'superstore'},
];

export function findShowcase(slug: string) {
  return showcaseEntries.find((e) => e.slug === slug);
}
