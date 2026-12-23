import type { Query } from './query.js';
import { rowsOf } from './query.js';

/*
 * The schema `jobs`, the package's own: the app's migrations know nothing of it. A migration is
 * one DO block, so it is applied whole or not at all under any driver, and it is never edited
 * once released: a change is a new one at the end. While an app is being deployed the code before
 * a migration runs beside the code after it, so a migration only adds what the old code can ignore.
 */

/** Two processes that migrate at once: the second waits, then finds the work done. */
const LOCK = `PERFORM pg_advisory_xact_lock(hashtextextended('@jobber-space/jobs', 0));`;

const SETUP = `
DO $setup$
BEGIN
  ${LOCK}

  IF NOT EXISTS (SELECT FROM pg_namespace WHERE nspname = 'jobs') THEN
    CREATE SCHEMA jobs;
  END IF;

  CREATE TABLE IF NOT EXISTS jobs.migration (
    version int PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  );
END
$setup$`;

const MIGRATIONS: readonly string[] = [
  `
  CREATE TABLE jobs.job (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL,
    data jsonb NOT NULL,
    key text,
    -- The second a schedule's run is for: one row for it, whichever process writes it first.
    slot timestamptz,
    state text NOT NULL DEFAULT 'waiting'
      CHECK (state IN ('waiting', 'running', 'done', 'failed')),
    run_at timestamptz NOT NULL DEFAULT now(),
    -- The runs that count, this one included.
    attempts int NOT NULL DEFAULT 0,
    -- Every time it was taken, never lowered: a run writes only while it is the last to have it.
    claims int NOT NULL DEFAULT 0,
    locked_until timestamptz,
    error text,
    created_at timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz,
    CONSTRAINT job_slot UNIQUE (name, slot)
  );

  CREATE UNIQUE INDEX job_key_unfinished ON jobs.job (name, key)
    WHERE state IN ('waiting', 'running');
  CREATE INDEX job_due ON jobs.job (name, run_at) WHERE state = 'waiting';
  CREATE INDEX job_running ON jobs.job (name, locked_until) WHERE state = 'running';
  CREATE INDEX job_finished ON jobs.job (finished_at) WHERE finished_at IS NOT NULL;

  -- Takes due jobs with no more than most running in every process together. The count is a
  -- statement of its own after the lock, so it sees what the lock's last holder committed.
  CREATE FUNCTION jobs.claim_within(job_name text, wanted int, lease float8, most int)
  RETURNS SETOF jobs.job LANGUAGE plpgsql VOLATILE AS $claim$
  DECLARE
    room int;
  BEGIN
    PERFORM pg_advisory_xact_lock(hashtextextended('jobs:' || job_name, 0));

    SELECT least(wanted, most - count(*)) INTO room
    FROM jobs.job WHERE name = job_name AND state = 'running';

    IF room <= 0 THEN
      RETURN;
    END IF;

    RETURN QUERY
      WITH due AS MATERIALIZED (
        SELECT j.id FROM jobs.job j
        WHERE j.name = job_name AND j.state = 'waiting' AND j.run_at <= now()
        ORDER BY j.run_at, j.id
        LIMIT room
        FOR UPDATE SKIP LOCKED
      )
      UPDATE jobs.job j SET state = 'running', attempts = j.attempts + 1, claims = j.claims + 1,
        locked_until = now() + make_interval(secs => lease)
      FROM due WHERE j.id = due.id
      RETURNING j.*;
  END
  $claim$;
  `,
];

/** The version this code needs. */
export const SCHEMA_VERSION = MIGRATIONS.length;

const migration = (version: number, body: string): string => `
DO $migration$
BEGIN
  ${LOCK}

  IF EXISTS (SELECT FROM jobs.migration WHERE version = ${String(version)}) THEN
    RETURN;
  END IF;

  ${body}

  INSERT INTO jobs.migration (version) VALUES (${String(version)});
END
$migration$`;

export interface MigrateOptions {
  /** On a connection that may create a schema: the role the app migrates its own tables with. */
  readonly query: Query;
  /** The roles that add and run jobs, where they aren't the one that migrates. */
  readonly grantTo?: readonly string[];
}

/**
 * Brings the schema `jobs` to what this version of the package needs: made on the first call,
 * nothing to do on the next. Run it where the app applies its own migrations, before the code
 * that needs it starts.
 */
export async function migrateJobs({ query, grantTo = [] }: MigrateOptions): Promise<void> {
  await query(SETUP, []);

  for (const [index, body] of MIGRATIONS.entries()) {
    // One after another: each builds on the last.
    // oxlint-disable-next-line no-await-in-loop
    await query(migration(index + 1, body), []);
  }

  if (grantTo.length > 0) {
    await query(grants(grantTo.map(quoted).join(', ')), []);
  }
}

const grants = (roles: string): string => `
DO $grants$
BEGIN
  ${LOCK}

  GRANT USAGE ON SCHEMA jobs TO ${roles};
  GRANT SELECT ON jobs.migration TO ${roles};
  GRANT SELECT, INSERT, UPDATE, DELETE ON jobs.job TO ${roles};
  GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA jobs TO ${roles};
END
$grants$`;

/** A role's name as SQL reads it; inside a dollar-quoted block, so a `$` is no part of one. */
function quoted(role: string): string {
  if (role === '' || /[$\0]/.test(role)) {
    throw new TypeError(`Not a role's name: ${JSON.stringify(role)}`);
  }

  return `"${role.replaceAll('"', '""')}"`;
}

/** Throws where the schema isn't there, or is older than this code. A newer one is fine. */
export async function assertMigrated(query: Query): Promise<void> {
  const [found] = await rowsOf<{ ready: boolean }>(
    query,
    `SELECT json_build_object('ready', to_regclass('jobs.migration') IS NOT NULL)::text AS row`,
  );

  const [current] = found?.ready
    ? await rowsOf<{ version: number }>(
        query,
        `SELECT json_build_object('version', coalesce(max(version), 0))::text AS row FROM jobs.migration`,
      )
    : [];

  const version = current?.version ?? 0;

  if (version < SCHEMA_VERSION) {
    throw new Error(
      `The schema jobs is at version ${String(version)} and this code needs ${String(SCHEMA_VERSION)}: run migrateJobs() first`,
    );
  }
}
