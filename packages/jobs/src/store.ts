import type { Query } from './query.js';
import { rowsOf } from './query.js';

/*
 * The queue's statements on its tables. Every time is the database's clock, so processes whose
 * own clocks differ agree on what is due and what is lost. A run writes to its job by `claims`,
 * so one that was taken back and runs elsewhere is no longer its to change.
 */

export interface ClaimedJob {
  readonly id: string;
  readonly claims: number;
  readonly attempts: number;
  readonly data: unknown;
  readonly progress: unknown;
  /** What it was added with in place of its handler's own. */
  readonly maxAttempts: number | null;
  readonly backoffMs: number | null;
  readonly timeoutMs: number | null;
  /** Milliseconds since the epoch. */
  readonly createdAt: number;
}

/** A job's runs: `attempts` at most, `backoffMs × 2^(run − 1)` between them. */
export interface Retry {
  readonly attempts: number;
  readonly backoffMs: number;
}

/** How long a claim lasts unless it is renewed: `leaseMs`, and not past the run's own end. */
export interface Lease {
  readonly leaseMs: number;
  /** The handler's; a job's own goes before it. */
  readonly timeoutMs: number;
  /** After the timeout, to write down how the run ended. */
  readonly settleMs: number;
}

/** What a name's jobs may do in every process together; 0: no limit. */
export interface Limits {
  readonly running: number;
  /** Runs started in each window of `perMs`. */
  readonly started: number;
  readonly perMs: number;
}

export type JobState = 'waiting' | 'running' | 'done' | 'failed' | 'cancelled';

export interface LostJob {
  readonly id: string;
  readonly state: JobState;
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
  /** None is taken until `resume`. */
  readonly paused: boolean;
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
  readonly name: string;
  readonly key: string | null;
  readonly priority: number;
  /**
   * `waiting` between its runs too: `error` says that the last one failed. `running` until the run
   * ends, though it was told to stop by `cancel`.
   */
  readonly state: JobState;
  /** The runs that count, the one under way included. */
  readonly attempts: number;
  /** What its handler last reported; null before that. */
  readonly progress: unknown;
  /** What its handler returned; null until it is done, or when it returned nothing. */
  readonly result: unknown;
  /** Why its last run failed; null once it is done, or before any did. */
  readonly error: string | null;
  readonly createdAt: Date;
  /** When its last run began; null before the first. */
  readonly startedAt: Date | null;
  /** Null while it waits or runs. */
  readonly finishedAt: Date | null;
}

/** A schedule that `jobs.schedule` made. */
export interface JobSchedule {
  readonly name: string;
  readonly key: string;
  readonly pattern: string;
  readonly timeZone: string;
  readonly data: unknown;
  /** When its next job is added. */
  readonly nextAt: Date;
}

/** A schedule whose time has come, with the database's time, both in seconds since the epoch. */
export interface DueSchedule {
  readonly name: string;
  readonly key: string;
  readonly pattern: string;
  readonly timeZone: string;
  readonly at: number;
  readonly now: number;
}

/** How the jobs of a name ended in an hour. */
export interface JobHour {
  readonly name: string;
  /** Its start. */
  readonly hour: Date;
  readonly done: number;
  /** For good. One run again since may be missing. */
  readonly failed: number;
  /** The last runs of those done, together: over `done`, the average. */
  readonly runMs: number;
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
  'data', r.data, 'progress', r.progress, 'maxAttempts', r.max_attempts, 'backoffMs', r.backoff_ms,
  'timeoutMs', r.timeout_ms, 'createdAt', ${MS('r.created_at')})::text AS row`;

/** The order jobs are taken in, and begin in. */
const FIRST = (job: string): string => `${job}.priority DESC, ${job}.run_at, ${job}.id`;

/** A run lets go of its job: one that was told to stop meanwhile is cancelled, whatever comes next. */
const LET_GO = (state: string, finishedAt: string): string =>
  `state = CASE WHEN cancelled_at IS NULL THEN ${state} ELSE 'cancelled' END,
   finished_at = CASE WHEN cancelled_at IS NULL THEN ${finishedAt} ELSE now() END,
   locked_until = NULL`;

const pauseMs = (retry: Retry, attempts: number): number =>
  Math.min(LONGEST_PAUSE_MS, retry.backoffMs * 2 ** (attempts - 1)) *
  (1 - JITTER + Math.random() * 2 * JITTER);

const dateOrNull = (ms: number | null): Date | null => (ms === null ? null : new Date(ms));

/** Postgres's text holds no NUL. */
const errorText = (error: string): string => error.replaceAll('\0', '').slice(0, ERROR_LENGTH);

/** An option left out is an empty text, as a value is never null (query.ts). */
const orNothing = (value: number | undefined): string => (value === undefined ? '' : String(value));

/** Its id; null where it wasn't written, as a job of the name with that key waits or runs. */
export async function insertJob(
  query: Query,
  job: {
    name: string;
    data: string;
    key: string | undefined;
    runAt: RunAt;
    priority: number;
    maxAttempts: number | undefined;
    backoffMs: number | undefined;
    timeoutMs: number | undefined;
  },
): Promise<string | null> {
  const [when, value] =
    'at' in job.runAt
      ? ['to_timestamp($4::float8 / 1000)', job.runAt.at]
      : ['now() + make_interval(secs => $4::float8 / 1000)', job.runAt.delayMs];

  const [id] = await rowsOf<string>(
    query,
    `INSERT INTO jobs.job (name, data, key, run_at, priority, max_attempts, backoff_ms, timeout_ms)
     VALUES ($1::text, $2::text::jsonb, nullif($3::text, ''), ${when}, $5::int4,
       nullif($6::text, '')::int4, nullif($7::text, '')::int4, nullif($8::text, '')::int4)
     ON CONFLICT DO NOTHING RETURNING to_json(id::text)::text AS row`,
    [
      job.name,
      job.data,
      job.key ?? '',
      value,
      job.priority,
      orNothing(job.maxAttempts),
      orNothing(job.backoffMs),
      orNothing(job.timeoutMs),
    ],
  );

  return id ?? null;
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

const STATUS = `json_build_object('id', id::text, 'name', name, 'key', key, 'priority', priority,
  'state', state, 'attempts', attempts, 'progress', progress, 'result', result, 'error', error,
  'createdAt', ${MS('created_at')}, 'startedAt', ${MS('started_at')},
  'finishedAt', ${MS('finished_at')})::text AS row`;

async function findStatus(
  query: Query,
  text: string,
  values: readonly string[],
): Promise<JobStatus | null> {
  const [row] = await rowsOf<
    Omit<JobStatus, 'createdAt' | 'startedAt' | 'finishedAt'> & {
      createdAt: number;
      startedAt: number | null;
      finishedAt: number | null;
    }
  >(query, text, values);

  return row
    ? {
        ...row,
        createdAt: new Date(row.createdAt),
        startedAt: dateOrNull(row.startedAt),
        finishedAt: dateOrNull(row.finishedAt),
      }
    : null;
}

export const findJob = (query: Query, id: string): Promise<JobStatus | null> =>
  findStatus(query, `SELECT ${STATUS} FROM jobs.job WHERE id = $1::text::bigint`, [id]);

/**
 * The live job of the name with that key, or else the last one added: an older one that failed may
 * be the live one, run again.
 */
export const findLatestJob = (query: Query, name: string, key: string): Promise<JobStatus | null> =>
  findStatus(
    query,
    `SELECT ${STATUS} FROM jobs.job WHERE name = $1::text AND key = $2::text
     ORDER BY state IN ('waiting', 'running') DESC, id DESC LIMIT 1`,
    [name, key],
  );

/** Which job: by its id, or the live one of a name and a key. */
export type JobTarget = string | { readonly name: string; readonly key: string };

/**
 * A waiting job is over at once; one that runs is marked, and over when its run lets go of it, so its
 * key and its place in the limits are held till then. Whether it waited or ran.
 */
export async function cancelJob(query: Query, target: JobTarget): Promise<boolean> {
  const [which, values] =
    typeof target === 'string'
      ? ['id = $1::text::bigint', [target]]
      : ['name = $1::text AND key = $2::text', [target.name, target.key]];

  const cancelled = await rowsOf(
    query,
    `UPDATE jobs.job SET cancelled_at = coalesce(cancelled_at, now()),
       state = CASE state WHEN 'waiting' THEN 'cancelled' ELSE state END,
       finished_at = CASE state WHEN 'waiting' THEN now() END
     WHERE ${which} AND state IN ('waiting', 'running') RETURNING id::text AS row`,
    values,
  );

  return cancelled.length > 0;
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

/** Made, or changed: its next time stays unless its pattern or zone is another. */
export async function putSchedule(
  query: Query,
  schedule: {
    name: string;
    key: string;
    pattern: string;
    timeZone: string;
    data: string;
    next: number;
  },
): Promise<void> {
  await query(
    `INSERT INTO jobs.schedule AS s (name, key, pattern, time_zone, data, next_at)
     VALUES ($1::text, $2::text, $3::text, $4::text, $5::text::jsonb, to_timestamp($6::float8))
     ON CONFLICT (name, key) DO UPDATE SET pattern = excluded.pattern,
       time_zone = excluded.time_zone, data = excluded.data,
       next_at = CASE WHEN (s.pattern, s.time_zone) = (excluded.pattern, excluded.time_zone)
         THEN s.next_at ELSE excluded.next_at END`,
    [
      schedule.name,
      schedule.key,
      schedule.pattern,
      schedule.timeZone,
      schedule.data,
      schedule.next,
    ],
  );
}

export async function deleteSchedule(query: Query, name: string, key: string): Promise<boolean> {
  const deleted = await rowsOf(
    query,
    `DELETE FROM jobs.schedule WHERE name = $1::text AND key = $2::text
     RETURNING to_json(key)::text AS row`,
    [name, key],
  );

  return deleted.length > 0;
}

export async function findSchedules(query: Query, name: string): Promise<JobSchedule[]> {
  const rows = await rowsOf<Omit<JobSchedule, 'nextAt'> & { nextAt: number }>(
    query,
    `SELECT json_build_object('name', name, 'key', key, 'pattern', pattern, 'timeZone', time_zone,
       'data', data, 'nextAt', ${MS('next_at')})::text AS row
     FROM jobs.schedule WHERE name = $1::text ORDER BY key`,
    [name],
  );

  return rows.map((row) => ({ ...row, nextAt: new Date(row.nextAt) }));
}

/** The longest due first, up to `limit`. */
export function findDueSchedules(query: Query, limit: number): Promise<DueSchedule[]> {
  return rowsOf<DueSchedule>(
    query,
    `SELECT json_build_object('name', name, 'key', key, 'pattern', pattern, 'timeZone', time_zone,
       'at', extract(epoch FROM next_at)::float8,
       'now', floor(extract(epoch FROM now()))::float8)::text AS row
     FROM jobs.schedule WHERE next_at <= now() ORDER BY next_at LIMIT $1::int4`,
    [limit],
  );
}

/**
 * Moves a due schedule on to `next` and adds its job, in one statement: whichever process comes
 * first, and none if the schedule was changed or deleted meanwhile. No job while the one before it
 * waits or runs, as its key is the same.
 */
export async function fireSchedule(query: Query, due: DueSchedule, next: number): Promise<void> {
  await query(
    `WITH moved AS (
       UPDATE jobs.schedule SET next_at = to_timestamp($1::float8)
       WHERE name = $2::text AND key = $3::text AND pattern = $4::text AND time_zone = $5::text
         AND next_at = to_timestamp($6::float8)
       RETURNING name, key, data
     )
     INSERT INTO jobs.job (name, key, data) SELECT name, key, data FROM moved
     ON CONFLICT DO NOTHING`,
    [next, due.name, due.key, due.pattern, due.timeZone, due.at],
  );
}

/** A schedule this process can't read, put off by an hour, so it holds up no other. */
export async function putOffSchedule(query: Query, due: DueSchedule): Promise<void> {
  await query(
    `UPDATE jobs.schedule SET next_at = now() + interval '1 hour'
     WHERE name = $1::text AND key = $2::text AND next_at = to_timestamp($3::float8)`,
    [due.name, due.key, due.at],
  );
}

/**
 * Those of `names` with a job that may start now, but for the paused. A look into the index for each:
 * what it costs doesn't grow with the jobs that wait.
 */
export function findDueNames(query: Query, names: readonly string[]): Promise<string[]> {
  return rowsOf<string>(
    query,
    `SELECT to_json(v.name)::text AS row FROM jsonb_array_elements_text($1::text::jsonb) v(name)
     WHERE EXISTS (SELECT FROM jobs.job j
         WHERE j.name = v.name AND j.state = 'waiting' AND j.run_at <= now())
       AND NOT EXISTS (SELECT FROM jobs.queue q WHERE q.name = v.name AND q.paused)`,
    [JSON.stringify(names)],
  );
}

/** Up to `limit` due jobs of `name`, in their order, past those another process is taking. */
export function claimJobs(
  query: Query,
  name: string,
  limit: number,
  { leaseMs, timeoutMs, settleMs }: Lease,
): Promise<ClaimedJob[]> {
  return rowsOf<ClaimedJob>(
    query,
    `WITH due AS MATERIALIZED (
       SELECT j.id FROM jobs.job j
       WHERE j.name = $1::text AND j.state = 'waiting' AND j.run_at <= now()
         AND NOT EXISTS (SELECT FROM jobs.queue q WHERE q.name = j.name AND q.paused)
       ORDER BY ${FIRST('j')}
       LIMIT $2::int4
       FOR UPDATE SKIP LOCKED
     ), r AS (
       UPDATE jobs.job j SET state = 'running', attempts = j.attempts + 1, claims = j.claims + 1,
         started_at = now(), locked_until = now() + make_interval(secs =>
           least($3::float8, coalesce(j.timeout_ms, $4::float8) + $5::float8) / 1000)
       FROM due WHERE j.id = due.id
       RETURNING j.*
     )
     SELECT ${CLAIMED} FROM r ORDER BY ${FIRST('r')}`,
    [name, limit, leaseMs, timeoutMs, settleMs],
  );
}

/** As `claimJobs`, within what the name may do in every process together. */
export function claimLimitedJobs(
  query: Query,
  name: string,
  limit: number,
  { leaseMs, timeoutMs, settleMs }: Lease,
  limits: Limits,
): Promise<ClaimedJob[]> {
  return rowsOf<ClaimedJob>(
    query,
    `SELECT ${CLAIMED}
     FROM jobs.claim_limited($1::text, $2::int4, $3::float8, $4::float8, $5::float8, $6::int4,
       $7::int4, $8::float8) r
     ORDER BY ${FIRST('r')}`,
    [name, limit, leaseMs, timeoutMs, settleMs, limits.running, limits.started, limits.perMs],
  );
}

type Claim = Pick<ClaimedJob, 'id' | 'claims'>;

/** Changes the job while it is the run's. Where it stands then; null: it is the run's no more. */
async function change(
  query: Query,
  job: Claim,
  set: string,
  values: readonly (string | number)[],
): Promise<JobState | null> {
  const next = values.length + 1;

  const [state] = await rowsOf<JobState>(
    query,
    `UPDATE jobs.job SET ${set}
     WHERE id = $${String(next)}::text::bigint AND claims = $${String(next + 1)}::int4
       AND state = 'running'
     RETURNING to_json(state)::text AS row`,
    [...values, job.id, job.claims],
  );

  return state ?? null;
}

/** Done, with what the handler returned, as JSON; also one told to stop that did its work first. */
export function completeJob(query: Query, job: Claim, result: string): Promise<JobState | null> {
  return change(
    query,
    job,
    `state = 'done', finished_at = now(), locked_until = NULL, error = NULL, result = $1::text::json`,
    [result],
  );
}

/** `progress` as JSON. */
export function reportProgress(
  query: Query,
  job: Claim,
  progress: string,
): Promise<JobState | null> {
  return change(query, job, `progress = $1::text::json`, [progress]);
}

/** Failed for good, or cancelled. */
export function failJob(query: Query, job: Claim, error: string): Promise<JobState | null> {
  return change(query, job, `${LET_GO(`'failed'`, 'now()')}, error = $1::text`, [errorText(error)]);
}

/** Failed, and runs again after its pause, unless it was cancelled. */
export function retryJobLater(
  query: Query,
  job: ClaimedJob,
  error: string,
  retry: Retry,
): Promise<JobState | null> {
  return change(
    query,
    job,
    `${LET_GO(`'waiting'`, 'NULL')}, error = $1::text,
     run_at = now() + make_interval(secs => $2::float8 / 1000)`,
    [errorText(error), pauseMs(retry, job.attempts)],
  );
}

/** Back to wait, as if it had not run: a stop and a postponement spend no retry. Or cancelled. */
export function returnJob(query: Query, job: Claim, runAt: RunAt): Promise<JobState | null> {
  const [when, value] =
    'at' in runAt
      ? ['to_timestamp($1::float8 / 1000)', runAt.at]
      : ['now() + make_interval(secs => $1::float8 / 1000)', runAt.delayMs];

  return change(
    query,
    job,
    `${LET_GO(`'waiting'`, 'NULL')}, attempts = attempts - 1, run_at = ${when}`,
    [value],
  );
}

/** The run's for so much longer. */
export function renewJob(query: Query, job: Claim, leaseMs: number): Promise<JobState | null> {
  return change(query, job, `locked_until = now() + make_interval(secs => $1::float8 / 1000)`, [
    leaseMs,
  ]);
}

/** Those of a process's runs that still have their job, and whether each was told to stop. */
export function findHeldJobs(
  query: Query,
  ids: readonly string[],
): Promise<{ readonly id: string; readonly claims: number; readonly cancelled: boolean }[]> {
  return rowsOf(
    query,
    `SELECT json_build_object('id', id::text, 'claims', claims,
       'cancelled', cancelled_at IS NOT NULL)::text AS row
     FROM jobs.job WHERE state = 'running'
       AND id IN (SELECT jsonb_array_elements_text($1::text::jsonb)::bigint)`,
    [JSON.stringify(ids)],
  );
}

/** Names with a run whose claim ran out: its process died, or it is past its timeout. */
export function findLostNames(query: Query): Promise<string[]> {
  return rowsOf<string>(
    query,
    `SELECT to_json(name)::text AS row FROM jobs.job
     WHERE state = 'running' AND locked_until < now() GROUP BY name`,
  );
}

/** The lost runs of `name`, as failed ones: again after their pause, failed for good, or cancelled. */
export function takeBackLostJobs(query: Query, name: string, retry: Retry): Promise<LostJob[]> {
  return rowsOf<LostJob>(
    query,
    `WITH r AS (
       UPDATE jobs.job j SET
         ${LET_GO(
           `CASE WHEN j.attempts >= coalesce(j.max_attempts, v.attempts) THEN 'failed' ELSE 'waiting' END`,
           `CASE WHEN j.attempts >= coalesce(j.max_attempts, v.attempts) THEN now() END`,
         )},
         run_at = now() + make_interval(secs =>
           least(v.longest, coalesce(j.backoff_ms, v.backoff)
             * power(2::float8, least(j.attempts - 1, 60))) / 1000
           * (v.shortest + random() * v.spread)),
         error = 'Lost: its process died, or it ran past its timeout'
       FROM (SELECT $1::int4 AS attempts, $2::float8 AS longest, $3::float8 AS backoff,
         $4::float8 AS shortest, $5::float8 AS spread) v
       WHERE j.name = $6::text AND j.state = 'running' AND j.locked_until < now()
       RETURNING j.id, j.state, j.data
     )
     SELECT json_build_object('id', id::text, 'state', state, 'data', data)::text AS row FROM r`,
    [retry.attempts, LONGEST_PAUSE_MS, retry.backoffMs, 1 - JITTER, 2 * JITTER, name],
  );
}

/** The lost runs of a name this process has no handler of: to wait for a process that has one. */
export async function releaseLostJobs(query: Query, name: string): Promise<number> {
  const released = await rowsOf(
    query,
    `UPDATE jobs.job SET ${LET_GO(`'waiting'`, 'NULL')}, run_at = now()
     WHERE name = $1::text AND state = 'running' AND locked_until < now()
     RETURNING id::text AS row`,
    [name],
  );

  return released.length;
}

/** Where `jobs.history` ends: the hours from here on are counted from the jobs themselves. */
const HISTORY_END = `coalesce((SELECT max(hour) + interval '1 hour' FROM jobs.history), '-infinity')`;

/** The hour of UTC: `date_trunc` without a zone goes by the session's. */
const HOUR = `date_trunc('hour', finished_at, 'UTC')`;

/** One that was cancelled is no end to count. */
const ENDED = `state IN ('done', 'failed') AND finished_at IS NOT NULL`;

const COUNTS = `count(*) FILTER (WHERE state = 'done') AS done,
  count(*) FILTER (WHERE state = 'failed') AS failed,
  coalesce(round(sum(extract(epoch FROM finished_at - started_at) * 1000)
    FILTER (WHERE state = 'done')), 0) AS run_ms`;

/**
 * Writes down the hours that are over, before their jobs are deleted. Five minutes past the hour:
 * a job's end is the time its statement began, and is seen a little later.
 */
export async function recordHistory(query: Query): Promise<void> {
  await query(
    `INSERT INTO jobs.history (name, hour, done, failed, run_ms)
     SELECT name, ${HOUR}, ${COUNTS} FROM jobs.job
     WHERE ${ENDED} AND finished_at >= ${HISTORY_END}
       AND finished_at < date_trunc('hour', now() - interval '5 minutes', 'UTC')
     GROUP BY 1, 2 ON CONFLICT DO NOTHING`,
    [],
  );
}

export async function deleteHistory(query: Query, keepMs: number): Promise<void> {
  await query(
    `DELETE FROM jobs.history WHERE hour < now() - make_interval(secs => $1::float8 / 1000)`,
    [keepMs],
  );
}

/** From the hour of `since`, milliseconds since the epoch; of every name where `name` is empty. */
export async function findHistory(query: Query, since: number, name: string): Promise<JobHour[]> {
  const rows = await rowsOf<Omit<JobHour, 'hour'> & { hour: number }>(
    query,
    `SELECT json_build_object('name', h.name, 'hour', ${MS('h.hour')}, 'done', h.done,
       'failed', h.failed, 'runMs', h.run_ms)::text AS row
     FROM (
       SELECT name, hour, done, failed, run_ms FROM jobs.history
       UNION ALL
       SELECT name, ${HOUR}, ${COUNTS} FROM jobs.job
       WHERE ${ENDED} AND finished_at >= ${HISTORY_END} GROUP BY 1, 2
     ) h
     WHERE h.hour >= date_trunc('hour', to_timestamp($1::float8 / 1000), 'UTC')
       AND h.name = coalesce(nullif($2::text, ''), h.name)
     ORDER BY h.hour, h.name`,
    [since, name],
  );

  return rows.map((row) => ({ ...row, hour: new Date(row.hour) }));
}

/** Deletes jobs done or cancelled, and jobs failed, longer ago than each is kept. */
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
 * are seen and cleaned up. Never those of a name this process runs, nor of one that is paused or
 * was in that time: they waited for no process. How many.
 */
export async function failStrandedJobs(
  query: Query,
  afterMs: number,
  handled: readonly string[],
): Promise<number> {
  const failed = await rowsOf(
    query,
    `WITH v AS (SELECT now() - make_interval(secs => $1::float8 / 1000) AS since)
     UPDATE jobs.job j SET state = 'failed', finished_at = now(),
       error = 'No handler: no process took it'
     FROM v
     WHERE j.state = 'waiting' AND j.run_at < v.since
       AND j.name NOT IN (SELECT jsonb_array_elements_text($2::text::jsonb))
       AND NOT EXISTS (SELECT FROM jobs.queue q
         WHERE q.name = j.name AND (q.paused OR q.switched_at > v.since))
     RETURNING j.id::text AS row`,
    [afterMs, JSON.stringify(handled)],
  );

  return failed.length;
}

/** Whether it changed: false where the name was so already. */
export async function setPaused(query: Query, name: string, paused: boolean): Promise<boolean> {
  const changed = await rowsOf(
    query,
    `INSERT INTO jobs.queue AS q (name, paused, switched_at)
     SELECT $1::text, v.paused, now() FROM (SELECT $2::text::boolean AS paused) v
     WHERE v.paused OR EXISTS (SELECT FROM jobs.queue e WHERE e.name = $3::text AND e.paused)
     ON CONFLICT (name) DO UPDATE SET paused = excluded.paused, switched_at = excluded.switched_at
       WHERE q.paused <> excluded.paused
     RETURNING to_json(q.name)::text AS row`,
    [name, String(paused), name],
  );

  return changed.length > 0;
}

export function findStats(query: Query): Promise<JobStats[]> {
  return rowsOf<JobStats>(
    query,
    `SELECT json_build_object(
       'name', name,
       'due', count(*) FILTER (WHERE state = 'waiting' AND run_at <= now()),
       'later', count(*) FILTER (WHERE state = 'waiting' AND run_at > now()),
       'running', count(*) FILTER (WHERE state = 'running'),
       'paused', bool_or(state IS NULL),
       'failedLastDay', count(*) FILTER (WHERE state = 'failed' AND finished_at > now() - interval '1 day'),
       'oldestDueMs', coalesce(greatest(0, ${MS('now()')}
         - ${MS(`min(run_at) FILTER (WHERE state = 'waiting' AND run_at <= now())`)}), 0)
     )::text AS row
     FROM (
       SELECT name, state, run_at, finished_at FROM jobs.job
       UNION ALL
       -- A paused name is told of with no job too.
       SELECT name, NULL, NULL, NULL FROM jobs.queue WHERE paused
     ) j GROUP BY name ORDER BY name`,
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

/**
 * A failed or cancelled job to run now with all its runs again. False: it is neither, or one with its
 * key waits or runs.
 */
export async function reviveJob(query: Query, id: string): Promise<boolean> {
  const [revived] = await rowsOf<boolean>(
    query,
    `SELECT to_json(jobs.revive($1::text::bigint))::text AS row`,
    [id],
  );

  return revived === true;
}
