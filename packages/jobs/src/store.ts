import type { Backoff } from './backoff.js';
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
  readonly backoff: number | readonly number[] | null;
  readonly timeoutMs: number | null;
  /** The ids of the jobs it came after. */
  readonly after: readonly string[];
  /** Milliseconds since the epoch. */
  readonly createdAt: number;
}

/** A job's runs: `attempts` at most, with a pause between them. */
export interface Retry {
  readonly attempts: number;
  readonly backoff: Backoff;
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
  /** At once of each group; the groups take turns then. */
  readonly inGroup: number;
  /** One at once of each group, and none past one that will run again; `inGroup` isn't asked then. */
  readonly inOrder: boolean;
}

export type JobState = 'waiting' | 'running' | 'done' | 'failed' | 'cancelled';

/** A run whose claim ran out. */
export type LostRun = Pick<
  ClaimedJob,
  'id' | 'claims' | 'attempts' | 'data' | 'maxAttempts' | 'backoff'
>;

/** How many jobs of a name there are, by where they stand. */
export interface JobStats {
  readonly name: string;
  /** Waiting, and may start now. */
  readonly due: number;
  /** Waiting for their time: a delay, a retry. */
  readonly later: number;
  readonly running: number;
  /** None is taken until `resume`, or until `pausedUntil`. */
  readonly paused: boolean;
  /** When the pause ends by itself; null: it doesn't, or there is none. */
  readonly pausedUntil: Date | null;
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
  readonly group: string | null;
  readonly priority: number;
  /** The ids of the jobs it comes after. */
  readonly after: readonly string[];
  /**
   * `waiting` between its runs too: `error` says that the last one failed. `running` until the run
   * ends, though it was told to stop by `cancel`.
   */
  readonly state: JobState;
  /** As it was added, or changed since. */
  readonly data: unknown;
  /** When it may start; null unless it waits, and while it waits for another job to be over. */
  readonly runAt: Date | null;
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

const ERROR_LENGTH = 2000;

const MS = (column: string): string => `(extract(epoch FROM ${column}) * 1000)::float8`;

const CLAIMED = `json_build_object('id', r.id::text, 'claims', r.claims, 'attempts', r.attempts,
  'data', r.data, 'progress', r.progress, 'maxAttempts', r.max_attempts,
  'backoff', coalesce(r.backoff_steps, to_json(r.backoff_ms)), 'timeoutMs', r.timeout_ms,
  'after', coalesce(to_json(r.after_ids::text[]), '[]'), 'createdAt', ${MS('r.created_at')})::text AS row`;

/** The order jobs are taken in, and begin in. */
const FIRST = (job: string): string => `${job}.priority DESC, ${job}.run_at, ${job}.id`;

/** A run lets go of its job: one that was told to stop meanwhile is cancelled, whatever comes next. */
const LET_GO = (state: string, finishedAt: string): string =>
  `state = CASE WHEN cancelled_at IS NULL THEN ${state} ELSE 'cancelled' END,
   finished_at = CASE WHEN cancelled_at IS NULL THEN ${finishedAt} ELSE now() END,
   locked_until = NULL`;

const dateOrNull = (ms: number | null): Date | null => (ms === null ? null : new Date(ms));

/** Postgres's text holds no NUL. */
const errorText = (error: string): string => error.replaceAll('\0', '').slice(0, ERROR_LENGTH);

/** A job as its statement reads it: an option left out is not in the JSON. Times are milliseconds. */
export interface NewJob {
  readonly key: string | undefined;
  readonly group: string | undefined;
  /** The ids of the jobs it comes after; not an empty list. */
  readonly after: readonly string[] | undefined;
  /** It runs though one of them failed. */
  readonly any: boolean;
  readonly data: unknown;
  readonly at: number | undefined;
  readonly delay: number | undefined;
  readonly priority: number | undefined;
  readonly attempts: number | undefined;
  readonly backoff: number | undefined;
  readonly steps: readonly number[] | undefined;
  readonly timeout: number | undefined;
  /** None if one with the key was added in so long. */
  readonly once: number | undefined;
}

/**
 * Their ids, in the order of `jobs`; null for one that wasn't written, as a job of the name with its
 * key waits, runs, or was added too short a time ago. The ids are taken first: an insert can't tell
 * which of its rows it left out.
 */
export async function insertJobs(
  query: Query,
  name: string,
  jobs: readonly NewJob[],
): Promise<(string | null)[]> {
  const added = await rowsOf<{ n: number; id: string }>(
    query,
    `WITH v AS MATERIALIZED (
       SELECT nextval('jobs.job_id_seq') AS id, coalesce(to_timestamp(r.at / 1000),
         now() + make_interval(secs => coalesce(r.delay, 0) / 1000)) AS due, r.* FROM (
         SELECT * FROM json_to_recordset($1::text::json) AS i(n int, key text, data jsonb, at float8,
           delay float8, priority int, attempts int, backoff int, steps json, timeout int, once float8,
           "group" text, after bigint[], "any" boolean)
         ORDER BY n
       ) r
     ), added AS (
       INSERT INTO jobs.job AS j (id, name, key, data, run_at, priority, max_attempts, backoff_ms,
         backoff_steps, timeout_ms, group_key, next_at, after_ids, after_any, created_at)
       SELECT v.id, t.name, v.key, coalesce(v.data, 'null'),
         CASE WHEN v.after IS NULL THEN v.due ELSE 'infinity' END,
         coalesce(v.priority, 0), v.attempts, v.backoff, v.steps, v.timeout,
         coalesce(v."group", ''), CASE WHEN v.after IS NOT NULL THEN v.due END, v.after, v."any",
         now()
       FROM v, (SELECT $2::text AS name) t
       WHERE NOT EXISTS (SELECT FROM jobs.job o WHERE o.name = t.name AND o.next_key = v.key)
         AND NOT EXISTS (SELECT FROM jobs.job o WHERE o.name = t.name AND o.key = v.key
           AND o.created_at > now() - make_interval(secs => v.once / 1000) AND o.state <> 'cancelled')
       ORDER BY v.n
       ON CONFLICT DO NOTHING RETURNING j.id
     )
     SELECT json_build_object('n', v.n, 'id', v.id::text)::text AS row FROM v JOIN added USING (id)`,
    [JSON.stringify(jobs.map((job, n) => ({ ...job, n }))), name],
  );

  const ids = new Map(added.map(({ n, id }) => [n, id]));

  return jobs.map((_job, n) => ids.get(n) ?? null);
}

/**
 * Adds a job whose key may be taken: next in line behind one that runs, and in place of one that
 * waits where `replace` says so. Its id; null where one that waits was left as it is.
 */
export async function putJob(
  query: Query,
  name: string,
  { key, ...job }: NewJob & { readonly key: string },
  replace: boolean,
): Promise<string | null> {
  const [id] = await rowsOf<string | null>(
    query,
    `SELECT coalesce(to_json(jobs.put_job($1::text, $2::text, $3::text::json, $4::text::boolean)::text),
       'null')::text AS row`,
    [name, key, JSON.stringify(job), String(replace)],
  );

  return id ?? null;
}

/** Those next in line whose key is free wait for their time from now on, as any job. */
export async function promoteJobs(query: Query): Promise<void> {
  await query(
    `SELECT to_json(jobs.promote())::text AS row
     WHERE EXISTS (SELECT FROM jobs.job WHERE next_key IS NOT NULL)`,
    [],
  );
}

/** A job over without its last run: by the end of one it came after. */
export type EndedJob = Pick<ClaimedJob, 'id' | 'attempts' | 'data'> & {
  readonly name: string;
  readonly error: string;
};

/**
 * Those that came after jobs that are over wait for their time from now on, as any job; or have
 * failed, where one of those failed or was cancelled and the job didn't say it runs all the same. A
 * job that is no more is over. Those that failed.
 */
export function releaseJobs(query: Query, limit: number): Promise<EndedJob[]> {
  return rowsOf<EndedJob>(
    query,
    `WITH ready AS MATERIALIZED (
       SELECT j.id, bad.id AS bad, bad.state FROM jobs.job j
       LEFT JOIN LATERAL (
         SELECT d.id, d.state FROM jobs.job d
         WHERE NOT j.after_any AND d.id = ANY (j.after_ids) AND d.state IN ('failed', 'cancelled')
         LIMIT 1
       ) bad ON true
       WHERE j.after_ids IS NOT NULL AND j.next_at IS NOT NULL
         AND (bad.id IS NOT NULL OR NOT EXISTS (SELECT FROM jobs.job d
           WHERE d.id = ANY (j.after_ids) AND d.state IN ('waiting', 'running')))
       LIMIT $1::int4
       FOR UPDATE OF j SKIP LOCKED
     ), r AS (
       UPDATE jobs.job j SET next_at = NULL,
         run_at = CASE WHEN ready.bad IS NULL THEN j.next_at ELSE j.run_at END,
         state = CASE WHEN ready.bad IS NULL THEN 'waiting' ELSE 'failed' END,
         finished_at = CASE WHEN ready.bad IS NOT NULL THEN now() END,
         error = CASE WHEN ready.bad IS NOT NULL
           THEN format('Not run: the job %s, which it comes after, is %s', ready.bad, ready.state) END
       FROM ready WHERE j.id = ready.id AND j.state = 'waiting'
       RETURNING j.*
     )
     SELECT json_build_object('id', id::text, 'name', name, 'attempts', attempts, 'data', data,
       'error', error)::text AS row FROM r WHERE state = 'failed'`,
    [limit],
  );
}

/** The jobs of these ids that are still there, in their order. */
export const findJobsOf = (query: Query, ids: readonly string[]): Promise<JobStatus[]> =>
  findStatuses(
    query,
    `JOIN (SELECT value::bigint AS of_id, ordinality AS place
       FROM jsonb_array_elements_text($1::text::jsonb) WITH ORDINALITY) v ON v.of_id = id
     ORDER BY v.place`,
    [JSON.stringify(ids)],
  );

/** The waiting job of `v.name` with the key `v.key`; of two, the one next in line, which runs last. */
const LAST_WAITING = `(SELECT w.id FROM jobs.job w
  WHERE w.name = v.name AND (w.key = v.key OR w.next_key = v.key) AND w.state = 'waiting'
  ORDER BY w.next_key IS NULL LIMIT 1)`;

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
     FROM (SELECT $1::text AS field, $2::text::jsonb AS value, $3::text AS name, $4::text AS key) v
     WHERE j.id = ${LAST_WAITING} AND j.state = 'waiting'
     RETURNING j.id::text AS row`,
    [job.field, job.value, job.name, job.key],
  );

  return changed.length > 0;
}

/** What a waiting job is to be instead; what is left out stays. */
export type JobChange = Omit<NewJob, 'key' | 'once' | 'data' | 'after' | 'any'> & {
  /** In a list of one, as null may be meant. */
  readonly data: readonly [unknown] | undefined;
};

/** Whether the job still waited: one that runs, or is over, is left as it is. */
export async function changeWaiting(
  query: Query,
  target: JobTarget,
  to: JobChange,
): Promise<boolean> {
  const [name, key, id] =
    typeof target === 'string' ? ['', '', target] : [target.name, target.key, ''];

  const changed = await rowsOf(
    query,
    `UPDATE jobs.job j SET
       data = CASE WHEN v.data IS NULL THEN j.data ELSE v.data -> 0 END,
       run_at = CASE WHEN j.next_at IS NULL THEN coalesce(v.due, j.run_at) ELSE j.run_at END,
       next_at = CASE WHEN j.next_at IS NOT NULL THEN coalesce(v.due, j.next_at) END,
       group_key = coalesce(v."group", j.group_key),
       priority = coalesce(v.priority, j.priority),
       max_attempts = coalesce(v.attempts, j.max_attempts),
       backoff_ms = CASE WHEN v.steps IS NULL THEN coalesce(v.backoff, j.backoff_ms) END,
       backoff_steps = CASE WHEN v.backoff IS NULL THEN coalesce(v.steps, j.backoff_steps) END,
       timeout_ms = coalesce(v.timeout, j.timeout_ms)
     FROM (
       SELECT $1::text AS name, $2::text AS key, nullif($3::text, '')::bigint AS id,
         coalesce(to_timestamp(i.at / 1000), now() + make_interval(secs => i.delay / 1000)) AS due, i.*
       FROM json_to_record($4::text::json) AS i(data jsonb, at float8, delay float8, priority int,
         attempts int, backoff int, steps json, timeout int, "group" text)
     ) v
     WHERE j.id = coalesce(v.id, ${LAST_WAITING}) AND j.state = 'waiting'
     RETURNING j.id::text AS row`,
    [name, key, id, JSON.stringify(to)],
  );

  return changed.length > 0;
}

const STATUS = `json_build_object('id', id::text, 'name', name, 'key', coalesce(key, next_key),
  'group', nullif(group_key, ''), 'after', coalesce(to_json(after_ids::text[]), '[]'),
  'priority', priority, 'state', state, 'data', data,
  'runAt', CASE WHEN state = 'waiting' AND next_at IS NULL THEN ${MS('run_at')} END,
  'attempts', attempts, 'progress', progress, 'result', result, 'error', error,
  'createdAt', ${MS('created_at')}, 'startedAt', ${MS('started_at')},
  'finishedAt', ${MS('finished_at')})::text AS row`;

/** `rest`: which of the jobs, and in what order. */
async function findStatuses(
  query: Query,
  rest: string,
  values: readonly (string | number)[],
): Promise<JobStatus[]> {
  const rows = await rowsOf<
    Omit<JobStatus, 'runAt' | 'createdAt' | 'startedAt' | 'finishedAt'> & {
      runAt: number | null;
      createdAt: number;
      startedAt: number | null;
      finishedAt: number | null;
    }
  >(query, `SELECT ${STATUS} FROM jobs.job ${rest}`, values);

  return rows.map((row) => ({
    ...row,
    runAt: dateOrNull(row.runAt),
    createdAt: new Date(row.createdAt),
    startedAt: dateOrNull(row.startedAt),
    finishedAt: dateOrNull(row.finishedAt),
  }));
}

export async function findJob(query: Query, id: string): Promise<JobStatus | null> {
  const [found] = await findStatuses(query, 'WHERE id = $1::text::bigint', [id]);

  return found ?? null;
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
  const [found] = await findStatuses(
    query,
    `WHERE name = $1::text AND key = $2::text
     ORDER BY state IN ('waiting', 'running') DESC, id DESC LIMIT 1`,
    [name, key],
  );

  return found ?? null;
}

/** The last added first. Only what is asked goes into the statement, so its indexes are found. */
export function findJobs(
  query: Query,
  asked: {
    readonly name: string | undefined;
    readonly key: string | undefined;
    readonly group: string | undefined;
    readonly states: readonly JobState[] | undefined;
    readonly before: string | undefined;
    readonly limit: number;
  },
): Promise<JobStatus[]> {
  const values: (string | number)[] = [];
  const where: string[] = [];

  const and = (condition: (placeholder: string) => string, value: string | undefined): void => {
    if (value !== undefined) {
      values.push(value);
      where.push(condition(`$${String(values.length)}::text`));
    }
  };

  and((name) => `name = ${name}`, asked.name);
  and(
    (key) => `id IN (SELECT o.id FROM jobs.job o, (SELECT ${key} AS key) v
    WHERE o.key = v.key OR o.next_key = v.key)`,
    asked.key,
  );
  and((group) => `group_key = ${group}`, asked.group);
  and(
    (states) => `state IN (SELECT jsonb_array_elements_text(${states}::jsonb))`,
    asked.states && JSON.stringify(asked.states),
  );
  and((before) => `id < ${before}::bigint`, asked.before);
  values.push(asked.limit);

  return findStatuses(
    query,
    `${where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY id DESC LIMIT $${String(values.length)}::int4`,
    values,
  );
}

/** Which job: by its id, or the live one of a name and a key. */
export type JobTarget = string | { readonly name: string; readonly key: string };

/** One that waits is over at once; one that runs is told by `cancelled_at`, and lets go by `LET_GO`. */
const CANCELLED = `cancelled_at = coalesce(j.cancelled_at, now()),
       state = CASE j.state WHEN 'waiting' THEN 'cancelled' ELSE j.state END,
       finished_at = CASE j.state WHEN 'waiting' THEN now() END,
       key = coalesce(j.key, j.next_key), next_key = NULL, next_at = NULL`;

/**
 * A waiting job is over at once; one that runs is marked, and over when its run lets go of it, so its
 * key and its place in the limits are held till then. By a key, the one next in line too. Whether
 * any waited or ran.
 */
export async function cancelJob(query: Query, target: JobTarget): Promise<boolean> {
  const [which, values] =
    typeof target === 'string'
      ? ['SELECT $1::text::bigint AS id', [target]]
      : [
          `SELECT c.id FROM jobs.job c, (SELECT $1::text AS name, $2::text AS key) v
           WHERE c.name = v.name AND (c.key = v.key OR c.next_key = v.key)
             AND c.state IN ('waiting', 'running')`,
          [target.name, target.key],
        ];

  const cancelled = await rowsOf(
    query,
    `UPDATE jobs.job j SET ${CANCELLED}
     WHERE id IN (${which}) AND state IN ('waiting', 'running') RETURNING id::text AS row`,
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
    `INSERT INTO jobs.job (name, data, key, slot, run_at, created_at)
     VALUES ($1::text, 'null', 'tick', to_timestamp($2::float8), now(), now())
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
     INSERT INTO jobs.job (name, key, data, run_at, created_at)
     SELECT name, key, data, now(), now() FROM moved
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

/**
 * Up to `limit` due jobs of `name`, in their order, past those another process is taking. The pause
 * is asked by the name itself, not by each job's: joined, all that is due would be read and sorted.
 */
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
         AND NOT EXISTS (SELECT FROM jobs.queue q WHERE q.name = $2::text AND q.paused)
       ORDER BY ${FIRST('j')}
       LIMIT $3::int4
       FOR UPDATE SKIP LOCKED
     ), r AS (
       UPDATE jobs.job j SET state = 'running', attempts = j.attempts + 1, claims = j.claims + 1,
         started_at = now(), locked_until = now() + make_interval(secs =>
           least($4::float8, coalesce(j.timeout_ms, $5::float8) + $6::float8) / 1000)
       FROM due WHERE j.id = due.id
       RETURNING j.*
     )
     SELECT ${CLAIMED} FROM r ORDER BY ${FIRST('r')}`,
    [name, name, limit, leaseMs, timeoutMs, settleMs],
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
  const { running, started, perMs, inGroup, inOrder } = limits;
  const values = [name, limit, leaseMs, timeoutMs, settleMs, running, started, perMs];

  if (inOrder) {
    return rowsOf<ClaimedJob>(
      query,
      `SELECT ${CLAIMED}
       FROM jobs.claim_in_order($1::text, $2::int4, $3::float8, $4::float8, $5::float8, $6::int4,
         $7::int4, $8::float8) r`,
      values,
    );
  }

  if (inGroup > 0) {
    // The order of the turns is no job's own: each begins at once, so it is left to the rows.
    return rowsOf<ClaimedJob>(
      query,
      `SELECT ${CLAIMED}
       FROM jobs.claim_grouped($1::text, $2::int4, $3::float8, $4::float8, $5::float8, $6::int4,
         $7::int4, $8::float8, $9::int4) r`,
      [...values, inGroup],
    );
  }

  return rowsOf<ClaimedJob>(
    query,
    `SELECT ${CLAIMED}
     FROM jobs.claim_limited($1::text, $2::int4, $3::float8, $4::float8, $5::float8, $6::int4,
       $7::int4, $8::float8) r
     ORDER BY ${FIRST('r')}`,
    values,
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
  job: Claim,
  error: string,
  pauseMs: number,
): Promise<JobState | null> {
  return change(
    query,
    job,
    `${LET_GO(`'waiting'`, 'NULL')}, error = $1::text,
     run_at = now() + make_interval(secs => $2::float8 / 1000)`,
    [errorText(error), pauseMs],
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

/** The lost runs of `name`, up to `limit`. */
export function findLostRuns(query: Query, name: string, limit: number): Promise<LostRun[]> {
  return rowsOf<LostRun>(
    query,
    `SELECT ${CLAIMED} FROM jobs.job r
     WHERE r.name = $1::text AND r.state = 'running' AND r.locked_until < now()
     ORDER BY r.locked_until LIMIT $2::int4`,
    [name, limit],
  );
}

/**
 * Takes lost runs back, as failed ones: again after their pause, failed for good where `final`, or
 * cancelled. One in an open transaction, which may be about to complete it, is passed over: the poll
 * waits for no app's transaction. Where each stands then, by its id; one that isn't there was taken back by another process.
 */
export async function takeBackRuns(
  query: Query,
  runs: readonly {
    readonly id: string;
    readonly claims: number;
    readonly final: boolean;
    readonly pauseMs: number;
  }[],
  error: string,
): Promise<ReadonlyMap<string, JobState>> {
  const taken = await rowsOf<{ id: string; state: JobState }>(
    query,
    `WITH v AS MATERIALIZED (
       SELECT g.* FROM json_to_recordset($1::text::json) AS g(id bigint, claims int, final boolean,
         "pauseMs" float8)
       JOIN jobs.job f ON f.id = g.id AND f.claims = g.claims
       WHERE f.state = 'running' AND f.locked_until < now()
       FOR UPDATE OF f SKIP LOCKED
     )
     UPDATE jobs.job j SET
       ${LET_GO(`CASE WHEN v.final THEN 'failed' ELSE 'waiting' END`, `CASE WHEN v.final THEN now() END`)},
       run_at = now() + make_interval(secs => v."pauseMs" / 1000), error = $2::text
     FROM v WHERE j.id = v.id AND j.claims = v.claims AND j.state = 'running'
     RETURNING json_build_object('id', j.id::text, 'state', j.state)::text AS row`,
    [JSON.stringify(runs), errorText(error)],
  );

  return new Map(taken.map(({ id, state }) => [id, state]));
}

/** The lost runs of a name this process has no handler of: to wait for a process that has one. */
export async function releaseLostJobs(query: Query, name: string): Promise<number> {
  const released = await rowsOf(
    query,
    `UPDATE jobs.job SET ${LET_GO(`'waiting'`, 'NULL')}, run_at = now()
     WHERE id IN (SELECT f.id FROM jobs.job f WHERE f.name = $1::text AND f.state = 'running'
       AND f.locked_until < now() FOR UPDATE SKIP LOCKED)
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

/**
 * No job of `name` is taken till then, or till someone resumes it. A pause under way is only made
 * longer: one that a run asks for never cuts short another's, nor a person's. Whether it changed.
 */
export async function pauseQueue(
  query: Query,
  name: string,
  until: number | undefined,
): Promise<boolean> {
  const changed = await rowsOf(
    query,
    `INSERT INTO jobs.queue AS q (name, paused, paused_until, switched_at)
     SELECT $1::text, true, v.until, now()
     FROM (SELECT to_timestamp(nullif($2::text, '')::float8 / 1000) AS until) v
     WHERE v.until IS NULL OR v.until > now()
     ON CONFLICT (name) DO UPDATE
       SET paused = true, paused_until = excluded.paused_until, switched_at = now()
       WHERE NOT q.paused OR (q.paused_until IS NOT NULL
         AND (excluded.paused_until IS NULL OR excluded.paused_until > q.paused_until))
     RETURNING to_json(q.name)::text AS row`,
    [name, until === undefined ? '' : String(until)],
  );

  return changed.length > 0;
}

/** Whether it was paused. */
export async function resumeQueue(query: Query, name: string): Promise<boolean> {
  const resumed = await rowsOf(
    query,
    `UPDATE jobs.queue SET paused = false, paused_until = NULL, switched_at = now()
     WHERE name = $1::text AND paused RETURNING to_json(name)::text AS row`,
    [name],
  );

  return resumed.length > 0;
}

/**
 * Ends the pauses whose time has come. A claim asks of `paused` alone, as the versions before do, so
 * a pause ends for them too.
 */
export async function endPauses(query: Query): Promise<void> {
  await rowsOf(
    query,
    `UPDATE jobs.queue SET paused = false, paused_until = NULL, switched_at = now()
     WHERE name IN (SELECT q.name FROM jobs.queue q WHERE q.paused AND q.paused_until <= now()
       FOR UPDATE SKIP LOCKED)
     RETURNING to_json(name)::text AS row`,
  );
}

export async function findStats(query: Query): Promise<JobStats[]> {
  const rows = await rowsOf<Omit<JobStats, 'pausedUntil'> & { pausedUntil: number | null }>(
    query,
    `SELECT json_build_object(
       'name', name,
       'due', count(*) FILTER (WHERE state = 'waiting' AND run_at <= now()),
       'later', count(*) FILTER (WHERE state = 'waiting' AND run_at > now()),
       'running', count(*) FILTER (WHERE state = 'running'),
       'paused', bool_or(state IS NULL),
       'pausedUntil', ${MS('min(paused_until)')},
       'failedLastDay', count(*) FILTER (WHERE state = 'failed' AND finished_at > now() - interval '1 day'),
       'oldestDueMs', coalesce(greatest(0, ${MS('now()')}
         - ${MS(`min(run_at) FILTER (WHERE state = 'waiting' AND run_at <= now())`)}), 0)
     )::text AS row
     FROM (
       SELECT name, state, run_at, finished_at, NULL AS paused_until FROM jobs.job
       UNION ALL
       -- A paused name is told of with no job too.
       SELECT name, NULL, NULL, NULL, paused_until FROM jobs.queue WHERE paused
     ) j GROUP BY name ORDER BY name`,
  );

  return rows.map((row) => ({
    ...row,
    pausedUntil: row.pausedUntil === null ? null : new Date(row.pausedUntil),
  }));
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

/** Which jobs `cancelMany` and `retryMany` are about. */
export interface JobSelection {
  readonly name: string;
  readonly group: string | undefined;
}

/** How many of a selection were looked at, how many changed, and the last id. */
interface Changed {
  readonly found: number;
  readonly changed: number;
  readonly last: string | null;
}

/** Calls `step` with the id to go on from until it finds fewer than `size`. How many changed in all. */
async function changeAll(
  size: number,
  step: (before: string) => Promise<Changed | undefined>,
): Promise<number> {
  let before = '';
  let total = 0;

  for (;;) {
    // Each step is a statement of its own, so no lock is held through all of them.
    // oxlint-disable-next-line no-await-in-loop
    const done = await step(before);

    total += done?.changed ?? 0;

    if (!done || done.last === null || done.found < size) {
      return total;
    }

    before = done.last;
  }
}

/** Jobs of a selection in a statement. */
const MANY = 1000;

/** `cancelJob` for every job of `name`, or of its group, that is there now. How many. */
export function cancelJobs(query: Query, { name, group }: JobSelection): Promise<number> {
  return changeAll(MANY, async (before) => {
    const [done] = await rowsOf<Changed>(
      query,
      `WITH v AS MATERIALIZED (
         SELECT j.id FROM jobs.job j, (SELECT nullif($1::text, '')::bigint AS before,
           nullif($2::text, '') AS of_group) o
         WHERE j.name = $3::text AND j.state IN ('waiting', 'running')
           AND (o.before IS NULL OR j.id < o.before)
           AND (o.of_group IS NULL OR j.group_key = o.of_group)
         ORDER BY j.id DESC LIMIT $4::int4
       ), r AS (
         UPDATE jobs.job j SET ${CANCELLED} FROM v
         WHERE j.id = v.id AND j.state IN ('waiting', 'running') AND j.cancelled_at IS NULL
         RETURNING j.id
       )
       SELECT json_build_object('found', (SELECT count(*) FROM v), 'changed', (SELECT count(*) FROM r),
         'last', (SELECT min(id)::text FROM v))::text AS row`,
      [before, group ?? '', name, MANY],
    );

    return done;
  });
}

/**
 * `reviveJob` for the failed jobs of `name`, or of its group, that failed since then. The last added
 * come first, so of several with one key the last one runs. How many.
 */
export function reviveJobs(
  query: Query,
  { name, group }: JobSelection,
  since: number | undefined,
): Promise<number> {
  return changeAll(MANY, async (before) => {
    const [done] = await rowsOf<Changed>(
      query,
      `WITH v AS MATERIALIZED (
         SELECT j.id FROM jobs.job j, (SELECT nullif($1::text, '')::bigint AS before,
           nullif($2::text, '') AS of_group,
           to_timestamp(nullif($3::text, '')::float8 / 1000) AS since) o
         WHERE j.name = $4::text AND j.state = 'failed'
           AND (o.before IS NULL OR j.id < o.before)
           AND (o.of_group IS NULL OR j.group_key = o.of_group)
           AND (o.since IS NULL OR j.finished_at >= o.since)
         ORDER BY j.id DESC LIMIT $5::int4
       ), r AS MATERIALIZED (
         SELECT v.id, jobs.revive(v.id) AS revived FROM v
       )
       SELECT json_build_object('found', count(*), 'changed', count(*) FILTER (WHERE revived),
         'last', min(id)::text)::text AS row FROM r`,
      [before, group ?? '', since === undefined ? '' : String(since), name, MANY],
    );

    return done;
  });
}
