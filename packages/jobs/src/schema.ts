import type { Query } from './query.js';
import { rowsOf } from './query.js';

/*
 * What this code needs of the schema `jobs`, which the app's `prisma db migrate` makes (control.ts).
 * It is looked up in the catalog, which any role may read: Prisma's own records may be closed to the
 * role the app connects as. A schema newer than the code is fine, as a migration only adds.
 */

/** The columns of `jobs.job`: a test holds them to the contract. */
export const COLUMNS = [
  'id',
  'name',
  'data',
  'key',
  'slot',
  'state',
  'run_at',
  'attempts',
  'claims',
  'locked_until',
  'error',
  'created_at',
  'finished_at',
] as const;

/** By name alone: a function that changes gets a new one. */
const FUNCTIONS = ['claim_within', 'retry_failed'] as const;

/** Throws where the schema isn't there, or is older than this code. */
export async function assertMigrated(query: Query): Promise<void> {
  const [found] = await rowsOf<{ columns: string[]; functions: string[] }>(
    query,
    `SELECT json_build_object(
       'columns', (SELECT coalesce(json_agg(a.attname), '[]') FROM pg_attribute a
         JOIN pg_class c ON c.oid = a.attrelid JOIN pg_namespace n ON n.oid = c.relnamespace
         WHERE n.nspname = 'jobs' AND c.relname = 'job' AND a.attnum > 0 AND NOT a.attisdropped),
       'functions', (SELECT coalesce(json_agg(p.proname), '[]') FROM pg_proc p
         JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'jobs')
     )::text AS row`,
  );

  const missing = [
    ...COLUMNS.filter((name) => !found?.columns.includes(name)).map((name) => `job.${name}`),
    ...FUNCTIONS.filter((name) => !found?.functions.includes(name)).map((name) => `${name}()`),
  ];

  if (missing.length > 0) {
    throw new Error(
      `The schema jobs is not what this version needs (no ${missing.join(', ')}): with @jobber-space/jobs/control in the extensions of prisma.config.ts, run "prisma contract emit", then "prisma db migrate"`,
    );
  }
}
