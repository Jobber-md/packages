import type { BatchHandler } from './batch.js';
import type { Cron } from './cron.js';
import { nextFire, parseCron } from './cron.js';
import type {
  AddOptions,
  BatchOptions,
  ChangeOptions,
  HandleOptions,
  Instant,
  JobHandler,
  JobLog,
  JobRun,
  JobsOptions,
  ListOptions,
  NewJobOptions,
  PauseOptions,
  RepeatOptions,
  RetryManyOptions,
  ScheduleOptions,
  SelectOptions,
} from './options.js';
import { backoffOf, finite, millisecondsAt, positive, wholeNumber } from './options.js';
import { byClock } from './query.js';
import type { Query } from './query.js';
import { assertMigrated } from './schema.js';
import type { JobInput, JobName, JobOutput, JobSchemas } from './schemas.js';
import { parseData } from './schemas.js';
import type {
  FailedJob,
  JobHour,
  JobSchedule,
  JobStats,
  JobStatus,
  JobTarget,
  Limits,
  NewJob,
} from './store.js';
import {
  appendToWaiting,
  cancelJob,
  changeWaiting,
  deleteSchedule,
  findFailedJobs,
  findHistory,
  findJob,
  findJobs,
  findLatestJob,
  findSchedules,
  findStats,
  insertJobs,
  putJob,
  putSchedule,
  reviveJob,
  pauseQueue,
  resumeQueue,
  cancelJobs,
  reviveJobs,
} from './store.js';
import type { Registration } from './worker.js';
import { BACKOFF_MS, jsonOf, newWorker } from './worker.js';

const DAY_MS = 24 * 60 * 60_000;

/** `Schemas`: what `schemas` says of each name; without it any name is taken, and `data` is unknown. */
export interface Jobs<Schemas extends JobSchemas = JobSchemas> {
  /**
   * What runs the jobs of `name`; one handler a name, registered before `start`. A job is run at
   * least once: a process may die between doing it and saying so, so a handler is safe to repeat.
   */
  handle<Name extends JobName<Schemas>>(
    name: Name,
    handler: JobHandler<JobOutput<Schemas, Name>>,
    options?: HandleOptions,
  ): void;
  /**
   * As `handle`, for many jobs at a time: those that are due, up to `size`, are given together. Each
   * is a job of its own still, with its own signal, repeats and result; `fail` on one fails it alone,
   * and one whose data doesn't fit its schema is left out and fails.
   */
  handleMany<Name extends JobName<Schemas>>(
    name: Name,
    handler: BatchHandler<JobOutput<Schemas, Name>>,
    options: BatchOptions,
  ): void;
  /**
   * Runs `run` on a cron pattern: `0 3 * * *`, or six fields with the second first. Once for its
   * time in every process together, and not while the run before it still goes. A run that failed
   * is not repeated unless `attempts` says so; the next one comes.
   */
  every(
    name: string,
    pattern: string,
    run: (run: JobRun) => Promise<unknown>,
    options?: ScheduleOptions,
  ): void;
  /**
   * A job of `name` to run now, or later. Written by `query`, so inside the app's transaction it
   * is there only if the transaction is. Its id; null when nothing was added, as one of its key is
   * live. With `ifTaken: 'replace'`, the id of the job it took the place of.
   */
  add<Name extends JobName<Schemas>>(
    name: Name,
    data: JobInput<Schemas, Name>,
    options?: AddOptions,
  ): Promise<string | null>;
  /**
   * Many jobs of `name` in one statement, all or none if it fails. Their ids in the same order, null
   * for each that `add` would have refused.
   */
  addMany<Name extends JobName<Schemas>>(
    name: Name,
    jobs: readonly (NewJobOptions & { readonly data: JobInput<Schemas, Name> })[],
    options?: Pick<AddOptions, 'query'>,
  ): Promise<(string | null)[]>;
  /**
   * Another time, data, priority or options for a job that waits, by its id or by its name and key;
   * what isn't given stays. Whether it still waited: one that runs or is over isn't changed.
   */
  change(target: JobTarget, to: ChangeOptions): Promise<boolean>;
  /**
   * Adds `value` to the list `field` in the data of the job of `name` with that key, if it still
   * waits: what `add` refused joins the job that is there. The list is made where there is none.
   * Whether a job was waiting: one that runs has its data already.
   */
  append(
    name: string,
    key: string,
    field: string,
    value: unknown,
    options?: Pick<AddOptions, 'query'>,
  ): Promise<boolean>;
  /**
   * Calls a job off, by its id or by its name and key. One that waits never runs. One that runs is
   * told by its signal, within a second or so, and is cancelled once its handler throws, with no
   * run more and no `onFailed`; it is done if the handler does its work all the same. By its key,
   * the one next in line behind it too. Whether any waited or ran.
   */
  cancel(target: JobTarget, options?: Pick<AddOptions, 'query'>): Promise<boolean>;
  /**
   * `cancel` for every job of a name, or of one group of it, that waits or runs now. How many. A
   * thousand at a time: with a `query` of a transaction, all of them or none.
   */
  cancelMany(which: SelectOptions, options?: Pick<AddOptions, 'query'>): Promise<number>;
  /** Where a job stands. Null when there was none, or it is deleted, its time over. */
  get(id: string): Promise<JobStatus | null>;
  /** The jobs of a name, a key or a state, the last added first, a page at a time. */
  list(options?: ListOptions): Promise<JobStatus[]>;
  /**
   * Where the job of `name` with that key stands: the live one, or else the last one added. Null
   * when there was none, or it is deleted, its time over.
   */
  latest(name: string, key: string): Promise<JobStatus | null>;
  /**
   * A schedule the app makes as it runs, a user's say: adds a job of `name` with this key and data
   * on the pattern, until `unschedule`. The same name and key again changes it. Its jobs are the
   * handler's of `name`; none is added while the one before it waits or runs, and those missed while
   * no process was up are one job at start. Throws on a pattern it can't read, or that never comes.
   */
  schedule<Name extends JobName<Schemas>>(
    name: Name,
    key: string,
    options: Omit<RepeatOptions, 'data'> &
      (undefined extends JobInput<Schemas, Name>
        ? { readonly data?: JobInput<Schemas, Name> }
        : { readonly data: JobInput<Schemas, Name> }),
  ): Promise<void>;
  /** No more jobs of it; one that waits stays. Whether there was such a schedule. */
  unschedule(name: string, key: string, options?: Pick<AddOptions, 'query'>): Promise<boolean>;
  /** Those `schedule` made for `name`, by key. */
  schedules(name: string): Promise<JobSchedule[]>;
  /**
   * No process takes a job of `name` until `resume`; those under way go on, and jobs are added as
   * ever. It holds through restarts. With `until` it ends by itself then. A pause under way is only
   * made longer: to cut it short, `resume` first. Whether anything changed.
   */
  pause(name: string, options?: PauseOptions): Promise<boolean>;
  /** Whether it was paused. */
  resume(name: string): Promise<boolean>;
  /**
   * Starts taking jobs, once every handler is registered; a process that only adds never calls it.
   * Throws where the schema isn't migrated to what this version needs.
   */
  start(): Promise<void>;
  /**
   * Takes no more, tells the runs under way to stop and waits for them, `stopGraceMs` at most:
   * call it before the database closes. For good: a stopped queue isn't started again.
   */
  stop(): Promise<void>;
  /** When this process last asked the table; null before the first time. For a health check. */
  polledAt(): Date | null;
  /** How many jobs of each name wait, run and failed. */
  stats(): Promise<JobStats[]>;
  /**
   * How the jobs ended, by name and hour of UTC, the present one too: for a graph. From the hour of
   * `since`, a day ago unless it says so. An hour in which none ended isn't there.
   */
  history(options?: { readonly name?: string; readonly since?: Instant }): Promise<JobHour[]>;
  /** The jobs that failed for good, the latest first; 100 unless `limit` says so. */
  failed(options?: { readonly limit?: number }): Promise<FailedJob[]>;
  /**
   * Runs a failed or cancelled job again, with all its runs. False: it is neither, or one of its key
   * is live.
   */
  retry(id: string): Promise<boolean>;
  /**
   * `retry` for the failed jobs of a name, or of one group of it: after a provider was down. How many
   * wait again. Of several with one key the last added runs.
   */
  retryMany(which: RetryManyOptions): Promise<number>;
}

/** The queue of one process, on the schema that the app's migrations made (`/control`). */
export function newJobs<const Schemas extends JobSchemas = JobSchemas>(
  options: JobsOptions<Schemas>,
): Jobs<Schemas> {
  const { log = consoleLog, around, onEvent, clock } = options;
  const now = clock ? () => finite('clock', millisecondsAt(clock())) : () => Date.now();
  const timed = clock ? byClock(now) : (given: Query): Query => given;
  const query = timed(options.query);
  const schemas = new Map(Object.entries(options.schemas ?? {}));
  const handlers = new Map<string, Registration>();
  const schedules = new Map<string, Cron>();

  const keepDoneMs = atLeastADay('keepDoneMs', options.keepDoneMs ?? 7 * DAY_MS);
  const keepFailedMs = atLeastADay('keepFailedMs', options.keepFailedMs ?? 28 * DAY_MS);

  const stopGraceMs = positive('stopGraceMs', options.stopGraceMs ?? 25_000);
  const { stopSignalMs = 0 } = options;

  if (!Number.isInteger(stopSignalMs) || stopSignalMs < 0 || stopSignalMs >= stopGraceMs) {
    throw new RangeError(
      `stopSignalMs: a whole number less than stopGraceMs, ${String(stopGraceMs)}, not ${String(stopSignalMs)}`,
    );
  }

  const worker = newWorker({
    query,
    timed,
    now,
    log,
    handlers,
    schedules,
    pollMs: positive('pollMs', options.pollMs ?? 1000),
    leaseMs: positive('leaseMs', options.leaseMs ?? 60_000),
    stopGraceMs,
    stopSignalMs,
    keepDoneMs,
    keepHistoryMs: atLeastADay('keepHistoryMs', options.keepHistoryMs ?? 90 * DAY_MS),
    keepFailedMs,
    ...(around && { around }),
    ...(onEvent && { onEvent }),
  });

  /** A function of the schema has the database's time alone: with a clock it is given one to go by. */
  const dueByClock = ({ at, delay = 0 }: NewJob): { at?: number | undefined } =>
    clock ? { at: at ?? now() + delay } : {};

  /** As it was given, not as the schema made it: the handler's side parses it again. */
  async function assertData(name: string, data: unknown): Promise<void> {
    const schema = schemas.get(name);

    if (schema) {
      await parseData(schema, name, data);
    }
  }

  function newJob(name: string, data: unknown, given: NewJobOptions): NewJob {
    const { key, onceMs, after, ifAfterFails } = given;

    if (key === '') {
      throw new TypeError(`The key of the job ${name} is empty`);
    }

    if (onceMs !== undefined && key === undefined) {
      throw new TypeError(`The job ${name}: onceMs goes by a key`);
    }

    if (onceMs !== undefined && onceMs > Math.min(keepDoneMs, keepFailedMs)) {
      throw new RangeError('onceMs: no longer than keepDoneMs and keepFailedMs');
    }

    if (ifAfterFails !== undefined && after === undefined) {
      throw new TypeError(`The job ${name}: ifAfterFails goes by after`);
    }

    return {
      ...optionsOf(given),
      key,
      data,
      after: after?.length ? after : undefined,
      any: ifAfterFails === 'run',
      once: onceMs === undefined ? undefined : positive('onceMs', onceMs),
    };
  }

  function register(
    name: string,
    handler: JobHandler,
    given: HandleOptions,
    batch?: Registration['batch'],
  ): void {
    if (handlers.has(name)) {
      throw new Error(`The job ${name} has a handler already`);
    }

    const schema = schemas.get(name);
    const limits = limitsOf(given);

    if (clock && limits) {
      throw new TypeError(
        `The job ${name}: its limits are counted by the database's time, not a clock's`,
      );
    }

    handlers.set(name, {
      handler: schema
        ? async (data, run) => handler(await parseData(schema, name, data), run)
        : handler,
      concurrency: positive('concurrency', given.concurrency ?? 1),
      limits,
      timeoutMs: positive('timeoutMs', given.timeoutMs ?? 15 * 60_000),
      retry: {
        attempts: positive('attempts', given.attempts ?? 5),
        backoff: backoffOf(given.backoffMs ?? BACKOFF_MS),
      },
      ...(given.onFailed && { onFailed: given.onFailed }),
      ...(batch && { batch }),
    });
  }

  const jobs: Jobs = {
    handle: (name, handler, given = {}) => {
      register(name, handler, given);
    },

    handleMany(name, handler, { size, ...given }) {
      register(name, async (data) => data, given, { size: positive('size', size), handler });
    },

    every(name, pattern, run, { timeZone = 'UTC', ...given } = {}) {
      const cron = parseCron(pattern, timeZone);

      register(name, (_data, jobRun) => run(jobRun), { attempts: 1, ...given });
      schedules.set(name, cron);
    },

    async add(name, data, given = {}) {
      const { key, ifTaken = 'skip', query: transaction = query } = given;
      const job = newJob(name, data, given);

      if (ifTaken !== 'skip' && (key === undefined || job.once !== undefined)) {
        throw new TypeError(`The job ${name}: ifTaken goes by a key, and not with onceMs`);
      }

      if (ifTaken !== 'skip' && job.after) {
        throw new TypeError(`The job ${name}: ifTaken doesn't go with after`);
      }

      await assertData(name, data);

      const [id = null] =
        ifTaken === 'skip' || key === undefined
          ? await insertJobs(timed(transaction), name, [job])
          : [
              await putJob(
                timed(transaction),
                name,
                { ...job, key, ...dueByClock(job) },
                ifTaken === 'replace',
              ),
            ];

      if (id !== null) {
        worker.wake();
      }

      return id;
    },

    async addMany(name, given, { query: transaction = query } = {}) {
      const added = given.map((one) => newJob(name, one.data, one));

      if (added.length === 0) {
        return [];
      }

      await Promise.all(added.map(({ data }) => assertData(name, data)));

      const ids = await insertJobs(timed(transaction), name, added);

      worker.wake();

      return ids;
    },

    async change(target, { query: transaction = query, data, ...given }) {
      if (typeof target !== 'string' && data !== undefined) {
        await assertData(target.name, data);
      }

      const changed = await changeWaiting(timed(transaction), target, {
        ...optionsOf(given),
        data: data === undefined ? undefined : [data],
      });

      if (changed) {
        worker.wake();
      }

      return changed;
    },

    append: (name, key, field, value, { query: transaction = query } = {}) =>
      appendToWaiting(timed(transaction), { name, key, field, value: jsonOf(value) }),

    async cancel(target, { query: transaction = query } = {}) {
      const cancelled = await cancelJob(timed(transaction), target);

      if (cancelled) {
        worker.watch();
      }

      return cancelled;
    },

    async cancelMany({ name, group }, { query: transaction = query } = {}) {
      const cancelled = await cancelJobs(timed(transaction), { name, group: groupOf(group) });

      if (cancelled > 0) {
        worker.watch();
      }

      return cancelled;
    },

    get: (id) => findJob(query, id),
    list: ({ name, key, group, state, before, limit = 100 } = {}) =>
      findJobs(query, {
        name,
        key,
        group,
        states: typeof state === 'string' ? [state] : state,
        before,
        limit: positive('limit', limit),
      }),
    latest: (name, key) => findLatestJob(query, name, key),

    async schedule(name, key, { pattern, timeZone = 'UTC', data, query: transaction = query }) {
      if (key === '') {
        throw new TypeError(`The key of the schedule ${name} is empty`);
      }

      const next = nextFire(parseCron(pattern, timeZone), Math.floor(now() / 1000));

      if (next === undefined) {
        throw new RangeError(`Cron "${pattern}": it never comes`);
      }

      await assertData(name, data);

      await putSchedule(timed(transaction), {
        name,
        key,
        pattern,
        timeZone,
        data: jsonOf(data),
        next,
      });
    },

    unschedule: (name, key, { query: transaction = query } = {}) =>
      deleteSchedule(timed(transaction), name, key),

    schedules: (name) => findSchedules(query, name),

    pause: (name, { until } = {}) =>
      pauseQueue(query, name, until === undefined ? undefined : millisecondsAt(until)),
    resume: async (name) => {
      const resumed = await resumeQueue(query, name);

      if (resumed) {
        worker.wake();
      }

      return resumed;
    },

    async start() {
      await assertMigrated(query);

      // A stop that came while the schema was read: nothing starts.
      if (worker.start()) {
        log('info', 'Jobs started', {
          handlers: [...handlers.keys()],
          schedules: [...schedules.keys()],
        });
      }
    },

    stop: () => worker.stop(),
    polledAt: () => worker.polledAt(),
    stats: () => findStats(query),
    history: ({ name = '', since } = {}) =>
      findHistory(query, since ? millisecondsAt(since) : now() - DAY_MS, name),
    failed: ({ limit = 100 } = {}) => findFailedJobs(query, positive('limit', limit)),
    retry: async (id) => {
      const revived = await reviveJob(query, id);

      if (revived) {
        if (clock) {
          // Due by the database's time, which may be ahead of the clock's.
          await changeWaiting(query, id, { ...optionsOf({}), at: now(), data: undefined });
        }

        worker.wake();
      }

      return revived;
    },

    async retryMany({ name, group, since }) {
      if (clock) {
        throw new TypeError(
          "retryMany goes by the database's time, not a clock's: retry them one by one",
        );
      }

      const revived = await reviveJobs(
        query,
        { name, group: groupOf(group) },
        since === undefined ? undefined : millisecondsAt(since),
      );

      if (revived > 0) {
        worker.wake();
      }

      return revived;
    },
  };

  // The names and their data are the schemas' to hold: by types where the app calls, as it runs above.
  return jobs as unknown as Jobs<Schemas>;
}

/** What `add`, `addMany` and `change` have in common; an option left out stays undefined. */
function optionsOf({
  runAt,
  delayMs,
  priority,
  attempts,
  backoffMs,
  timeoutMs,
  group,
}: Omit<NewJobOptions, 'key' | 'onceMs' | 'after' | 'ifAfterFails'>): Omit<
  NewJob,
  'key' | 'data' | 'once' | 'after' | 'any'
> {
  if (backoffMs !== undefined) {
    backoffOf(backoffMs);
  }

  return {
    at: runAt && finite('runAt', millisecondsAt(runAt)),
    delay: runAt || delayMs === undefined ? undefined : finite('delayMs', delayMs),
    priority: priority === undefined ? undefined : wholeNumber('priority', priority),
    attempts: attempts === undefined ? undefined : positive('attempts', attempts),
    backoff: typeof backoffMs === 'number' ? backoffMs : undefined,
    steps: typeof backoffMs === 'number' ? undefined : backoffMs,
    timeout: timeoutMs === undefined ? undefined : positive('timeoutMs', timeoutMs),
    group: groupOf(group),
  };
}

/** An empty one is a mistake: it would be the jobs of no group, or all of them. */
function groupOf(group: string | undefined): string | undefined {
  if (group === '') {
    throw new TypeError('The group of a job is empty');
  }

  return group;
}

function limitsOf({
  globalConcurrency,
  rateLimit,
  groupConcurrency,
  groupInOrder = false,
}: HandleOptions): Limits | undefined {
  if (groupInOrder && groupConcurrency !== undefined && groupConcurrency !== 1) {
    throw new RangeError('groupInOrder: one of a group at once, so groupConcurrency is 1');
  }

  if (
    globalConcurrency === undefined &&
    rateLimit === undefined &&
    groupConcurrency === undefined &&
    !groupInOrder
  ) {
    return undefined;
  }

  return {
    running: globalConcurrency === undefined ? 0 : positive('globalConcurrency', globalConcurrency),
    started: rateLimit ? positive('rateLimit.runs', rateLimit.runs) : 0,
    perMs: rateLimit ? positive('rateLimit.perMs', rateLimit.perMs) : 0,
    inGroup: groupConcurrency === undefined ? 0 : positive('groupConcurrency', groupConcurrency),
    inOrder: groupInOrder,
  };
}

/** A finished run of a schedule is what says it ran, and a start looks back a day. */
function atLeastADay(name: string, value: number): number {
  if (!(value > DAY_MS)) {
    throw new RangeError(`${name}: more than a day, not ${String(value)} ms`);
  }

  return value;
}

const consoleLog: JobLog = (level, message, fields) => {
  if (level !== 'info') {
    console[level](message, fields);
  }
};
