import type { Query } from './query.js';
import { rowsOf } from './query.js';

/*
 * What this code needs of the schema `jobs`, which the app's `prisma db migrate` makes (control.ts).
 * It is looked up in the catalog, which any role may read: Prisma's own records may be closed to the
 * role the app connects as. A schema newer than the code is fine, as a migration only adds.
 */

/** The columns of each table: a test holds them to the contract. */
export const COLUMNS = {
  job: [
    'id',
    'name',
    'data',
    'key',
    'group_key',
    'priority',
    'slot',
    'state',
    'run_at',
    'max_attempts',
    'backoff_ms',
    'timeout_ms',
    'backoff_steps',
    'next_key',
    'next_at',
    'after_ids',
    'after_any',
    'attempts',
    'claims',
    'locked_until',
    'started_at',
    'cancelled_at',
    'progress',
    'result',
    'error',
    'created_at',
    'finished_at',
  ],
  queue: ['name', 'paused', 'paused_until', 'switched_at', 'window_at', 'window_runs'],
  schedule: ['name', 'key', 'pattern', 'time_zone', 'data', 'next_at', 'created_at'],
  history: ['name', 'hour', 'done', 'failed', 'run_ms'],
} as const;

/** By name alone: a function that changes gets a new one. */
const FUNCTIONS = [
  'claim_limited',
  'revive',
  'claim_grouped',
  'put_job',
  'promote',
  'claim_in_order',
] as const;

/** Throws where the schema isn't there, or is older than this code. */
export async function assertMigrated(query: Query): Promise<void> {
  const [found] = await rowsOf<{ columns: string[]; functions: string[] }>(
    query,
    `SELECT json_build_object(
       'columns', (SELECT coalesce(json_agg(c.relname || '.' || a.attname), '[]') FROM pg_attribute a
         JOIN pg_class c ON c.oid = a.attrelid JOIN pg_namespace n ON n.oid = c.relnamespace
         WHERE n.nspname = 'jobs' AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped),
       'functions', (SELECT coalesce(json_agg(p.proname), '[]') FROM pg_proc p
         JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'jobs')
     )::text AS row`,
  );

  const missing = [
    ...Object.entries(COLUMNS)
      .flatMap(([table, columns]) => columns.map((name) => `${table}.${name}`))
      .filter((name) => !found?.columns.includes(name)),
    ...FUNCTIONS.filter((name) => !found?.functions.includes(name)).map((name) => `${name}()`),
  ];

  if (missing.length > 0) {
    throw new Error(
      `The schema jobs is not what this version needs (no ${missing.join(', ')}): with @jobber-space/jobs/control in the extensions of prisma.config.ts, run "prisma contract emit", then "prisma db migrate"`,
    );
  }
}
