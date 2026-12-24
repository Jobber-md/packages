import type { Cron } from './cron.js';
import { parseCron } from './cron.js';
import type {
  AddOptions,
  HandleOptions,
  JobHandler,
  JobLog,
  JobRun,
  JobsOptions,
  ScheduleOptions,
} from './options.js';
import { millisecondsAt, positive } from './options.js';
import { assertMigrated } from './schema.js';
import type { FailedJob, JobStats, JobStatus } from './store.js';
import {
  appendToWaiting,
  findFailedJobs,
  findLatestJob,
  findStats,
  insertJob,
  reviveJob,
} from './store.js';
import type { Registration } from './worker.js';
import { newWorker } from './worker.js';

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
    run: (run: JobRun) => Promise<void>,
    options?: ScheduleOptions,
  ): void;
  /**
   * A job of `name` to run now, or later. Written by `query`, so inside the app's transaction it
   * is there only if the transaction is. Whether it was added: not when one of its key is live.
   */
  add(name: string, data: unknown, options?: AddOptions): Promise<boolean>;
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
   * Where the job of `name` with that key stands: the live one, or else the last one added. Null
   * when there was none, or it is deleted, its time over.
   */
  latest(name: string, key: string): Promise<JobStatus | null>;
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
  /** The jobs that failed for good, the latest first; 100 unless `limit` says so. */
  failed(options?: { readonly limit?: number }): Promise<FailedJob[]>;
  /** Runs a failed job again, with all its runs. False: it isn't failed, or one of its key is live. */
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
    keepFailedMs: atLeastADay('keepFailedMs', options.keepFailedMs ?? 28 * DAY_MS),
  });

  function handle(name: string, handler: JobHandler, given: HandleOptions = {}): void {
    if (handlers.has(name)) {
      throw new Error(`The job ${name} has a handler already`);
    }

    handlers.set(name, {
      handler,
      concurrency: positive('concurrency', given.concurrency ?? 1),
      globalConcurrency:
        given.globalConcurrency === undefined
          ? undefined
          : positive('globalConcurrency', given.globalConcurrency),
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

    async add(name, data, { key, delayMs = 0, runAt, query: transaction = query } = {}) {
      if (key === '') {
        throw new TypeError(`The key of the job ${name} is empty`);
      }

      const added = await insertJob(transaction, {
        name,
        data: JSON.stringify(data ?? null),
        key,
        runAt: runAt ? { at: millisecondsAt(runAt) } : { delayMs },
      });

      if (added) {
        worker.wake();
      }

      return added;
    },

    append: (name, key, field, value, { query: transaction = query } = {}) =>
      appendToWaiting(transaction, { name, key, field, value: JSON.stringify(value ?? null) }),

    latest: (name, key) => findLatestJob(query, name, key),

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
