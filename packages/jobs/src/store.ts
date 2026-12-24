import type { Query } from './query.js';
import { rowsOf } from './query.js';

/*
 * The queue's statements on `jobs.job`. Every time is the database's clock, so processes whose
 * own clocks differ agree on what is due and what is lost. A run writes to its job by `claims`,
 * so one that was taken back and runs elsewhere is no longer its to change.
 */

export interface ClaimedJob {
  readonly id: string;
  readonly claims: number;
  readonly attempts: number;
  readonly data: unknown;
  /** Milliseconds since the epoch. */
  readonly createdAt: number;
}

/** A job's runs: `attempts` at most, `backoffMs × 2^(run − 1)` between them. */
export interface Retry {
  readonly attempts: number;
  readonly backoffMs: number;
}

export interface LostJob {
  readonly id: string;
  readonly state: 'waiting' | 'failed';
  readonly data: unknown;
}

/** How many jobs of a name there are, by where they stand. */
export interface JobStats {
  readonly name: string;
  /** Waiting, and may start now. */
  readonly due: number;
  /** Waiting for their time: a delay, a retry. */
  readonly later: number;
  readonly running: number;
  readonly failedLastDay: number;
  /** How long the one due longest has waited; 0 with none. */
  readonly oldestDueMs: number;
}

/** A job that failed for good. */
export interface FailedJob {
  readonly id: string;
  readonly name: string;
  readonly key: string | null;
  readonly attempts: number;
  readonly error: string;
  readonly createdAt: Date;
  readonly finishedAt: Date;
}

/** Where a job stands. */
export interface JobStatus {
  readonly id: string;
  /** `waiting` between its runs too: `error` says that the last one failed. */
  readonly state: 'waiting' | 'running' | 'done' | 'failed';
  /** The runs that count, the one under way included. */
  readonly attempts: number;
  /** Why its last run failed; null once it is done, or before any did. */
  readonly error: string | null;
  readonly createdAt: Date;
  /** Null while it waits or runs. */
  readonly finishedAt: Date | null;
}

/** When a job may start: so long from now, or at an instant. */
export type RunAt = { readonly delayMs: number } | { readonly at: number };

/** ±20 %, so jobs that failed together (the database, a provider) don't come back together. */
const JITTER = 0.2;

/** Doubling stops here: a day. */
const LONGEST_PAUSE_MS = 24 * 60 * 60_000;

const ERROR_LENGTH = 2000;

const MS = (column: string): string => `(extract(epoch FROM ${column}) * 1000)::float8`;

const CLAIMED = `json_build_object('id', r.id::text, 'claims', r.claims, 'attempts', r.attempts,
  'data', r.data, 'createdAt', ${MS('r.created_at')})::text AS row`;

const pauseMs = (retry: Retry, attempts: number): number =>
  Math.min(LONGEST_PAUSE_MS, retry.backoffMs * 2 ** (attempts - 1)) *
  (1 - JITTER + Math.random() * 2 * JITTER);

/** Postgres's text holds no NUL. */
const errorText = (error: string): string => error.replaceAll('\0', '').slice(0, ERROR_LENGTH);

/** Whether it was written: not while a job of the name with that key waits or runs. */
export async function insertJob(
  query: Query,
  job: { name: string; data: string; key: string | undefined; runAt: RunAt },
): Promise<boolean> {
  const [when, value] =
    'at' in job.runAt
      ? ['to_timestamp($4::float8 / 1000)', job.runAt.at]
      : ['now() + make_interval(secs => $4::float8 / 1000)', job.runAt.delayMs];

  const written = await rowsOf(
    query,
    `INSERT INTO jobs.job (name, data, key, run_at)
     VALUES ($1::text, $2::text::jsonb, nullif($3::text, ''), ${when})
     ON CONFLICT DO NOTHING RETURNING id::text AS row`,
    [job.name, job.data, job.key ?? '', value],
  );

  return written.length > 0;
}

/**
 * Adds `value`, as JSON, to the list `field` in the data of the waiting job with that key. A claim
 * passes over a row being changed, so the run that comes has the value. Whether one was waiting.
 */
export async function appendToWaiting(
  query: Query,
  job: { name: string; key: string; field: string; value: string },
): Promise<boolean> {
  const changed = await rowsOf(
    query,
    `UPDATE jobs.job j SET data = jsonb_set(j.data, ARRAY[v.field],
       coalesce(nullif(j.data -> v.field, 'null'), '[]') || jsonb_build_array(v.value))
     FROM (SELECT $1::text AS field, $2::text::jsonb AS value) v
     WHERE j.name = $3::text AND j.key = $4::text AND j.state = 'waiting'
     RETURNING j.id::text AS row`,
    [job.field, job.value, job.name, job.key],
  );

  return changed.length > 0;
}

/**
 * The live job of the name with that key, or else the last one added: an older one that failed may
 * be the live one, run again.
 */
export async function findLatestJob(
  query: Query,
  name: string,
  key: string,
): Promise<JobStatus | null> {
  const [row] = await rowsOf<
    Omit<JobStatus, 'createdAt' | 'finishedAt'> & { createdAt: number; finishedAt: number | null }
  >(
    query,
    `SELECT json_build_object('id', id::text, 'state', state, 'attempts', attempts, 'error', error,
       'createdAt', ${MS('created_at')}, 'finishedAt', ${MS('finished_at')})::text AS row
     FROM jobs.job WHERE name = $1::text AND key = $2::text
     ORDER BY state IN ('waiting', 'running') DESC, id DESC LIMIT 1`,
    [name, key],
  );

  return row
    ? {
        ...row,
        createdAt: new Date(row.createdAt),
        finishedAt: row.finishedAt === null ? null : new Date(row.finishedAt),
      }
    : null;
}

/**
 * A schedule's run for its second, seconds since the epoch: once whichever process comes first,
 * and not while the one before it waits or runs (its key is the same).
 */
export async function insertTick(query: Query, name: string, second: number): Promise<boolean> {
  const written = await rowsOf(
    query,
    `INSERT INTO jobs.job (name, data, key, slot)
     VALUES ($1::text, 'null', 'tick', to_timestamp($2::float8))
     ON CONFLICT DO NOTHING RETURNING id::text AS row`,
    [name, second],
  );

  return written.length > 0;
}

/** Names with a job that may start now. */
export function findDueNames(query: Query): Promise<string[]> {
  return rowsOf<string>(
    query,
    `SELECT to_json(name)::text AS row FROM jobs.job
     WHERE state = 'waiting' AND run_at <= now() GROUP BY name`,
  );
}

/** Up to `limit` due jobs of `name`, the longest due first, past those another process is taking. */
export function claimJobs(
  query: Query,
  name: string,
  limit: number,
  leaseMs: number,
): Promise<ClaimedJob[]> {
  return rowsOf<ClaimedJob>(
    query,
    `WITH due AS MATERIALIZED (
       SELECT id FROM jobs.job
       WHERE name = $1::text AND state = 'waiting' AND run_at <= now()
       ORDER BY run_at, id
       LIMIT $2::int4
       FOR UPDATE SKIP LOCKED
     ), r AS (
       UPDATE jobs.job j SET state = 'running', attempts = j.attempts + 1, claims = j.claims + 1,
         locked_until = now() + make_interval(secs => $3::float8 / 1000)
       FROM due WHERE j.id = due.id
       RETURNING j.*
     )
     SELECT ${CLAIMED} FROM r ORDER BY r.run_at, r.id`,
    [name, limit, leaseMs],
  );
}

/** As `claimJobs`, with no more than `most` of the name running in every process together. */
export function claimJobsWithin(
  query: Query,
  name: string,
  limit: number,
  leaseMs: number,
  most: number,
): Promise<ClaimedJob[]> {
  return rowsOf<ClaimedJob>(
    query,
    `SELECT ${CLAIMED}
     FROM jobs.claim_within($1::text, $2::int4, $3::float8 / 1000, $4::int4) r`,
    [name, limit, leaseMs, most],
  );
}

type Claim = Pick<ClaimedJob, 'id' | 'claims'>;

/** Changes the job while it is the run's. Whether it still was. */
async function change(
  query: Query,
  job: Claim,
  set: string,
  values: readonly (string | number)[],
): Promise<boolean> {
  const next = values.length + 1;

  const changed = await rowsOf(
    query,
    `UPDATE jobs.job SET ${set}
     WHERE id = $${String(next)}::text::bigint AND claims = $${String(next + 1)}::int4
       AND state = 'running'
     RETURNING id::text AS row`,
    [...values, job.id, job.claims],
  );

  return changed.length > 0;
}

export function completeJob(query: Query, job: Claim): Promise<boolean> {
  return change(
    query,
    job,
    `state = 'done', finished_at = now(), locked_until = NULL, error = NULL`,
    [],
  );
}

/** Failed for good. */
export function failJob(query: Query, job: Claim, error: string): Promise<boolean> {
  return change(
    query,
    job,
    `state = 'failed', finished_at = now(), locked_until = NULL, error = $1::text`,
    [errorText(error)],
  );
}

/** Failed, and runs again after its pause. */
export function retryJobLater(
  query: Query,
  job: ClaimedJob,
  error: string,
  retry: Retry,
): Promise<boolean> {
  return change(
    query,
    job,
    `state = 'waiting', locked_until = NULL, error = $1::text,
     run_at = now() + make_interval(secs => $2::float8 / 1000)`,
    [errorText(error), pauseMs(retry, job.attempts)],
  );
}

/** Back to wait, as if it had not run: a stop and a postponement spend no retry. */
export function returnJob(query: Query, job: Claim, runAt: RunAt): Promise<boolean> {
  const [when, value] =
    'at' in runAt
      ? ['to_timestamp($1::float8 / 1000)', runAt.at]
      : ['now() + make_interval(secs => $1::float8 / 1000)', runAt.delayMs];

  return change(
    query,
    job,
    `state = 'waiting', locked_until = NULL, attempts = attempts - 1, run_at = ${when}`,
    [value],
  );
}

/** The run's for so much longer. */
export function renewJob(query: Query, job: Claim, leaseMs: number): Promise<boolean> {
  return change(query, job, `locked_until = now() + make_interval(secs => $1::float8 / 1000)`, [
    leaseMs,
  ]);
}

/** Names with a run whose claim ran out: its process died, or it is past its timeout. */
export function findLostNames(query: Query): Promise<string[]> {
  return rowsOf<string>(
    query,
    `SELECT to_json(name)::text AS row FROM jobs.job
     WHERE state = 'running' AND locked_until < now() GROUP BY name`,
  );
}

/** The lost runs of `name`, as failed ones: again after their pause, or failed for good. */
export function takeBackLostJobs(query: Query, name: string, retry: Retry): Promise<LostJob[]> {
  return rowsOf<LostJob>(
    query,
    `WITH r AS (
       UPDATE jobs.job SET
         state = CASE WHEN attempts >= $1::int4 THEN 'failed' ELSE 'waiting' END,
         finished_at = CASE WHEN attempts >= $2::int4 THEN now() END,
         run_at = now() + make_interval(secs =>
           least($3::float8, $4::float8 * power(2::float8, least(attempts - 1, 60))) / 1000
           * ($5::float8 + random() * $6::float8)),
         locked_until = NULL,
         error = 'Lost: its process died, or it ran past its timeout'
       WHERE name = $7::text AND state = 'running' AND locked_until < now()
       RETURNING id, state, data
     )
     SELECT json_build_object('id', id::text, 'state', state, 'data', data)::text AS row FROM r`,
    [
      retry.attempts,
      retry.attempts,
      LONGEST_PAUSE_MS,
      retry.backoffMs,
      1 - JITTER,
      2 * JITTER,
      name,
    ],
  );
}

/** The lost runs of a name this process has no handler of: to wait for a process that has one. */
export async function releaseLostJobs(query: Query, name: string): Promise<number> {
  const released = await rowsOf(
    query,
    `UPDATE jobs.job SET state = 'waiting', run_at = now(), locked_until = NULL
     WHERE name = $1::text AND state = 'running' AND locked_until < now()
     RETURNING id::text AS row`,
    [name],
  );

  return released.length;
}

/** Deletes jobs done, and jobs failed, longer ago than each is kept. */
export async function deleteFinishedJobs(
  query: Query,
  keepDoneMs: number,
  keepFailedMs: number,
): Promise<void> {
  await query(
    `DELETE FROM jobs.job WHERE finished_at IS NOT NULL AND finished_at < now() - make_interval(
       secs => (CASE state WHEN 'failed' THEN $1::float8 ELSE $2::float8 END) / 1000)`,
    [keepFailedMs, keepDoneMs],
  );
}

/**
 * Jobs due for longer than `afterMs` that no process took: their code was removed. Failed, so they
 * are seen and cleaned up. Never those of a name this process runs. How many.
 */
export async function failStrandedJobs(
  query: Query,
  afterMs: number,
  handled: readonly string[],
): Promise<number> {
  const failed = await rowsOf(
    query,
    `UPDATE jobs.job SET state = 'failed', finished_at = now(),
       error = 'No handler: no process took it'
     WHERE state = 'waiting' AND run_at < now() - make_interval(secs => $1::float8 / 1000)
       AND name NOT IN (SELECT jsonb_array_elements_text($2::text::jsonb))
     RETURNING id::text AS row`,
    [afterMs, JSON.stringify(handled)],
  );

  return failed.length;
}

export function findStats(query: Query): Promise<JobStats[]> {
  return rowsOf<JobStats>(
    query,
    `SELECT json_build_object(
       'name', name,
       'due', count(*) FILTER (WHERE state = 'waiting' AND run_at <= now()),
       'later', count(*) FILTER (WHERE state = 'waiting' AND run_at > now()),
       'running', count(*) FILTER (WHERE state = 'running'),
       'failedLastDay', count(*) FILTER (WHERE state = 'failed' AND finished_at > now() - interval '1 day'),
       'oldestDueMs', coalesce(greatest(0, ${MS('now()')}
         - ${MS(`min(run_at) FILTER (WHERE state = 'waiting' AND run_at <= now())`)}), 0)
     )::text AS row
     FROM jobs.job GROUP BY name ORDER BY name`,
  );
}

/** The latest failed first. */
export async function findFailedJobs(query: Query, limit: number): Promise<FailedJob[]> {
  const rows = await rowsOf<
    Omit<FailedJob, 'createdAt' | 'finishedAt'> & { createdAt: number; finishedAt: number }
  >(
    query,
    `SELECT json_build_object('id', id::text, 'name', name, 'key', key, 'attempts', attempts,
       'error', coalesce(error, ''), 'createdAt', ${MS('created_at')},
       'finishedAt', ${MS('finished_at')})::text AS row
     FROM jobs.job WHERE state = 'failed' ORDER BY finished_at DESC, id DESC LIMIT $1::int4`,
    [limit],
  );

  return rows.map((row) => ({
    ...row,
    createdAt: new Date(row.createdAt),
    finishedAt: new Date(row.finishedAt),
  }));
}

/** A failed job to run now with all its runs again. False: not failed, or one with its key waits or runs. */
export async function reviveJob(query: Query, id: string): Promise<boolean> {
  const [revived] = await rowsOf<boolean>(
    query,
    `SELECT to_json(jobs.retry_failed($1::text::bigint))::text AS row`,
    [id],
  );

  return revived === true;
}
