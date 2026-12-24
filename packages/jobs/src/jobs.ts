import type { Cron } from './cron.js';
import { nextFire, parseCron } from './cron.js';
import type {
  AddOptions,
  HandleOptions,
  JobHandler,
  JobLog,
  JobRun,
  Instant,
  JobsOptions,
  RepeatOptions,
  ScheduleOptions,
} from './options.js';
import { millisecondsAt, positive, wholeNumber } from './options.js';
import { assertMigrated } from './schema.js';
import type {
  FailedJob,
  JobHour,
  JobSchedule,
  JobStats,
  JobStatus,
  JobTarget,
  Limits,
} from './store.js';
import {
  appendToWaiting,
  cancelJob,
  deleteSchedule,
  findFailedJobs,
  findHistory,
  findJob,
  findLatestJob,
  findSchedules,
  findStats,
  insertJob,
  putSchedule,
  reviveJob,
  setPaused,
} from './store.js';
import type { Registration } from './worker.js';
import { jsonOf, newWorker } from './worker.js';

const DAY_MS = 24 * 60 * 60_000;

export interface Jobs {
  /**
   * What runs the jobs of `name`; one handler a name, registered before `start`. A job is run at
   * least once: a process may die between doing it and saying so, so a handler is safe to repeat.
   */
  handle(name: string, handler: JobHandler, options?: HandleOptions): void;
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
   * is there only if the transaction is. Its id; null when it wasn't added, as one of its key is live.
   */
  add(name: string, data: unknown, options?: AddOptions): Promise<string | null>;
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
   * run more and no `onFailed`; it is done if the handler does its work all the same. Whether it
   * waited or ran.
   */
  cancel(target: JobTarget, options?: Pick<AddOptions, 'query'>): Promise<boolean>;
  /** Where a job stands. Null when there was none, or it is deleted, its time over. */
  get(id: string): Promise<JobStatus | null>;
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
  schedule(name: string, key: string, options: RepeatOptions): Promise<void>;
  /** No more jobs of it; one that waits stays. Whether there was such a schedule. */
  unschedule(name: string, key: string, options?: Pick<AddOptions, 'query'>): Promise<boolean>;
  /** Those `schedule` made for `name`, by key. */
  schedules(name: string): Promise<JobSchedule[]>;
  /**
   * No process takes a job of `name` until `resume`; those under way go on, and jobs are added as
   * ever. It holds through restarts. Whether it was going till now.
   */
  pause(name: string): Promise<boolean>;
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
}

/** The queue of one process, on the schema that the app's migrations made (`/control`). */
export function newJobs(options: JobsOptions): Jobs {
  const { query, log = consoleLog } = options;
  const handlers = new Map<string, Registration>();
  const schedules = new Map<string, Cron>();

  const worker = newWorker({
    query,
    log,
    handlers,
    schedules,
    pollMs: positive('pollMs', options.pollMs ?? 1000),
    leaseMs: positive('leaseMs', options.leaseMs ?? 60_000),
    stopGraceMs: positive('stopGraceMs', options.stopGraceMs ?? 25_000),
    keepDoneMs: atLeastADay('keepDoneMs', options.keepDoneMs ?? 7 * DAY_MS),
    keepHistoryMs: atLeastADay('keepHistoryMs', options.keepHistoryMs ?? 90 * DAY_MS),
    keepFailedMs: atLeastADay('keepFailedMs', options.keepFailedMs ?? 28 * DAY_MS),
  });

  function handle(name: string, handler: JobHandler, given: HandleOptions = {}): void {
    if (handlers.has(name)) {
      throw new Error(`The job ${name} has a handler already`);
    }

    handlers.set(name, {
      handler,
      concurrency: positive('concurrency', given.concurrency ?? 1),
      limits: limitsOf(given),
      timeoutMs: positive('timeoutMs', given.timeoutMs ?? 15 * 60_000),
      retry: {
        attempts: positive('attempts', given.attempts ?? 5),
        backoffMs: positive('backoffMs', given.backoffMs ?? 60_000),
      },
      ...(given.onFailed && { onFailed: given.onFailed }),
    });
  }

  return {
    handle,

    every(name, pattern, run, { timeZone = 'UTC', ...given } = {}) {
      const cron = parseCron(pattern, timeZone);

      handle(name, (_data, jobRun) => run(jobRun), { attempts: 1, ...given });
      schedules.set(name, cron);
    },

    async add(name, data, given = {}) {
      const { key, delayMs = 0, runAt, priority = 0, query: transaction = query } = given;
      const own = (option: 'attempts' | 'backoffMs' | 'timeoutMs'): number | undefined =>
        given[option] === undefined ? undefined : positive(option, given[option]);

      if (key === '') {
        throw new TypeError(`The key of the job ${name} is empty`);
      }

      const id = await insertJob(transaction, {
        name,
        data: jsonOf(data),
        key,
        runAt: runAt ? { at: millisecondsAt(runAt) } : { delayMs },
        priority: wholeNumber('priority', priority),
        maxAttempts: own('attempts'),
        backoffMs: own('backoffMs'),
        timeoutMs: own('timeoutMs'),
      });

      if (id !== null) {
        worker.wake();
      }

      return id;
    },

    append: (name, key, field, value, { query: transaction = query } = {}) =>
      appendToWaiting(transaction, { name, key, field, value: jsonOf(value) }),

    async cancel(target, { query: transaction = query } = {}) {
      const cancelled = await cancelJob(transaction, target);

      if (cancelled) {
        worker.watch();
      }

      return cancelled;
    },

    get: (id) => findJob(query, id),
    latest: (name, key) => findLatestJob(query, name, key),

    async schedule(name, key, { pattern, timeZone = 'UTC', data, query: transaction = query }) {
      if (key === '') {
        throw new TypeError(`The key of the schedule ${name} is empty`);
      }

      const next = nextFire(parseCron(pattern, timeZone), Math.floor(Date.now() / 1000));

      if (next === undefined) {
        throw new RangeError(`Cron "${pattern}": it never comes`);
      }

      await putSchedule(transaction, {
        name,
        key,
        pattern,
        timeZone,
        data: jsonOf(data),
        next,
      });
    },

    unschedule: (name, key, { query: transaction = query } = {}) =>
      deleteSchedule(transaction, name, key),

    schedules: (name) => findSchedules(query, name),

    pause: (name) => setPaused(query, name, true),
    resume: async (name) => {
      const resumed = await setPaused(query, name, false);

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
      findHistory(query, since ? millisecondsAt(since) : Date.now() - DAY_MS, name),
    failed: ({ limit = 100 } = {}) => findFailedJobs(query, positive('limit', limit)),
    retry: async (id) => {
      const revived = await reviveJob(query, id);

      if (revived) {
        worker.wake();
      }

      return revived;
    },
  };
}

function limitsOf({ globalConcurrency, rateLimit }: HandleOptions): Limits | undefined {
  if (globalConcurrency === undefined && rateLimit === undefined) {
    return undefined;
  }

  return {
    running: globalConcurrency === undefined ? 0 : positive('globalConcurrency', globalConcurrency),
    started: rateLimit ? positive('rateLimit.runs', rateLimit.runs) : 0,
    perMs: rateLimit ? positive('rateLimit.perMs', rateLimit.perMs) : 0,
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
