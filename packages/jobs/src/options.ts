import type { Backoff } from './backoff.js';
import { pauseAfter } from './backoff.js';
import type { Query } from './query.js';
import type { JobSchemas } from './schemas.js';
import type { JobState, JobStatus } from './store.js';

/** Where the queue says what went wrong, and that it started. */
export type JobLog = (
  level: 'info' | 'warn' | 'error',
  message: string,
  fields: Readonly<Record<string, unknown>>,
) => void;

/** What became of a run, told by the process it was in. */
export type JobEvent = {
  readonly name: string;
  readonly id: string;
  /** Which run: 1, the first. */
  readonly attempt: number;
} & (
  | { readonly type: 'started' }
  | { readonly type: 'done'; readonly runMs: number }
  /** Failed, and runs again after `pauseMs`. */
  | { readonly type: 'retrying'; readonly error: unknown; readonly pauseMs: number }
  /** Failed for good. */
  | { readonly type: 'failed'; readonly error: unknown }
  /** Told to stop by `cancel`, and stopped. */
  | { readonly type: 'cancelled' }
  /** Goes back to wait and spends no attempt: postponed, or the process stops. */
  | { readonly type: 'returned' }
);

/** A run as `around` is given it: `data` is as the table has it. */
export interface JobCall {
  readonly name: string;
  readonly data: unknown;
  readonly run: JobRun;
}

export interface JobsOptions<Schemas extends JobSchemas = JobSchemas> {
  readonly query: Query;
  /**
   * What the jobs of each name are given: a schema of zod, valibot or any library with the Standard
   * Schema side, by the name. `add` takes what it takes and refuses the rest, and the handler is given
   * what it makes of the data. With it, a name that isn't here is a type error, but in `every`.
   */
  readonly schemas?: Schemas;
  /**
   * Runs around each run of every handler: a trace, a context, a transaction. It calls `next`, the
   * rest of the run, and returns what that gave; what it throws fails the run.
   */
  readonly around?: (job: JobCall, next: () => Promise<unknown>) => Promise<unknown>;
  /** Told of each run as it begins and ends, for metrics. What it throws is only logged. */
  readonly onEvent?: (event: JobEvent) => void;
  /** Defaults to the console, warnings and errors alone. */
  readonly log?: JobLog;
  /** How often a process asks what is due; a job it added itself starts at once. Defaults to 1 s. */
  readonly pollMs?: number;
  /**
   * How long a run is its process's without a word: it is renewed while it goes, so a job whose
   * process died is taken back within this and a quarter more. Defaults to a minute.
   */
  readonly leaseMs?: number;
  /** How long `stop` waits for the runs under way. Defaults to 25 s. */
  readonly stopGraceMs?: number;
  /**
   * How long of `stopGraceMs` the runs go on before their signal says `stopping`: most end by then,
   * and the rest of it is for those that don't, to write down where they are. Defaults to 0: told at
   * once.
   */
  readonly stopSignalMs?: number;
  /** How long a job that is done or cancelled is kept. Defaults to 7 days; more than a day, a schedule's own memory. */
  readonly keepDoneMs?: number;
  /** How long a job that failed for good is kept. Defaults to 28 days. */
  readonly keepFailedMs?: number;
  /** How long `history` goes back. Defaults to 90 days. */
  readonly keepHistoryMs?: number;
  /**
   * For tests: the time to go by in place of the database's, so that a job for tomorrow runs once the
   * test's clock says so. Every process on the database needs the same one. What the database counts
   * by itself has no part in it: a handler with a limit and `retryMany` throw.
   */
  readonly clock?: () => Instant;
}

/** What a handler knows of its run. */
export interface JobRun {
  readonly id: string;
  /** 1 on the first run. */
  readonly attempt: number;
  /** No run follows if this one fails. */
  readonly lastAttempt: boolean;
  readonly createdAt: Date;
  /**
   * Aborts past the run's timeout, when the process stops, when the job is cancelled and when it was
   * taken back: its `reason` is a `JobAborted`.
   */
  readonly signal: AbortSignal;
  /** What `report` last wrote, by a run before this one too: to go on from there. Null: nothing. */
  readonly progress: unknown;
  /**
   * Writes how far the job is, anything JSON holds, for `jobs.get` and `jobs.latest` to tell. A
   * statement each time: not for every row of thousands. Changes nothing once the job isn't this
   * run's.
   */
  readonly report: (progress: unknown) => Promise<void>;
  /**
   * Writes the job down as done in the app's own transaction, with its result: the work and the job's
   * end are committed together or not at all, so no repeat finds the work done. The last thing in the
   * transaction. Throws where the job isn't this run's any more, which undoes the work with it. What
   * the handler returns is the result only where the transaction was undone and it returned all the
   * same.
   */
  readonly complete: (options?: CompleteOptions) => Promise<void>;
  /** The jobs this one came after, with their results, in the order `after` had; not those deleted. */
  readonly after: () => Promise<JobStatus[]>;
}

export interface CompleteOptions {
  readonly result?: unknown;
  /** The transaction, where `query` doesn't find the open one itself. */
  readonly query?: Query;
}

/**
 * `data` is as JSON gives it back, and may be from a version of the app before this one: check it.
 * What it returns is the job's `result`, kept as JSON as long as the job is.
 */
export type JobHandler<Data = unknown> = (data: Data, run: JobRun) => Promise<unknown>;

/** No more than `runs` started in a window, which begins with its first run and lasts `perMs`. */
export interface RateLimit {
  readonly runs: number;
  readonly perMs: number;
}

export interface HandleOptions {
  /** Runs at once in this process. Defaults to 1. */
  readonly concurrency?: number;
  /** Runs at once in every process together. None: no limit. */
  readonly globalConcurrency?: number;
  /**
   * Runs started in every process together, a window after another: `{ runs: 60, perMs: 60_000 }`.
   * Repeats count too. None: no limit.
   */
  readonly rateLimit?: RateLimit;
  /**
   * Runs at once of each `group` in every process together, so one tenant's jobs don't take every
   * place. Of one priority the groups take turns then, however many jobs each has. Jobs of no group
   * are one with no such limit. None: `group` changes nothing.
   */
  readonly groupConcurrency?: number;
  /**
   * The jobs of a group run one after another, and none passes one that failed and will run again:
   * the group waits till it is done or has failed for good. In the order of `priority`, then of when
   * each was due. `groupConcurrency` is 1 then. Jobs of no group are held by nothing.
   */
  readonly groupInOrder?: boolean;
  /** Runs before the job fails for good. Defaults to 5. */
  readonly attempts?: number;
  /**
   * The pause before the next run. A number doubles after each, ±20 %, to a day at most; a list is one
   * after each failed run, the last for all the rest; or a function of the failed run (1, the first)
   * and what it threw. Defaults to a minute.
   */
  readonly backoffMs?: Backoff;
  /** How long a run may take: past it, its signal aborts and it counts as failed. Defaults to 15 minutes. */
  readonly timeoutMs?: number;
  /** Once a job has failed for good. Best effort: not called if the process dies just then. */
  readonly onFailed?: (data: unknown, error: string) => Promise<void> | void;
}

export interface BatchOptions extends HandleOptions {
  /** Jobs in a batch at most: those that are due go, with no wait for more. `concurrency` is of batches. */
  readonly size: number;
}

export interface ScheduleOptions extends Pick<
  HandleOptions,
  'attempts' | 'backoffMs' | 'timeoutMs'
> {
  /** An IANA zone the pattern is read in. Defaults to UTC. */
  readonly timeZone?: string;
}

/** What `jobs.schedule` adds, and when. */
export interface RepeatOptions {
  /** As in `every`: `0 9 * * 1`, or six fields with the second first. */
  readonly pattern: string;
  /** An IANA zone the pattern is read in. Defaults to UTC. */
  readonly timeZone?: string;
  /** What each of its jobs is given. */
  readonly data?: unknown;
  /** The transaction to write it in, where `query` doesn't find the open one itself. */
  readonly query?: Query;
}

/** An instant: a `Date`, or a `Temporal.Instant`. */
export type Instant = Date | { readonly epochMilliseconds: number };

/** What a job is added with in place of its handler's own. */
export interface AddOptions extends Pick<HandleOptions, 'attempts' | 'timeoutMs'> {
  /** One live job of the name with this key at a time: `ifTaken` says what comes of a second one. */
  readonly key?: string;
  /**
   * What to do while a job with the key waits or runs. `skip`, the default: nothing is added.
   * `replace`: one that waits becomes this one, with its data, time and options. `follow`: one that
   * waits is left as it is, as it is still to come. With both, behind one that runs this one waits
   * for it to be over, so a change that came too late for the run has one of its own.
   */
  readonly ifTaken?: 'skip' | 'replace' | 'follow';
  /**
   * Adds nothing if one with the key was added in the last so long, whatever became of it, unless it
   * was cancelled. No longer than jobs are kept, and not with `ifTaken`.
   */
  readonly onceMs?: number;
  /** As its handler's `backoffMs`, but for the function, which no table holds. */
  readonly backoffMs?: number | readonly number[];
  /** Whose it is, a tenant's id: for a handler with `groupConcurrency`. */
  readonly group?: string;
  /**
   * The ids of jobs this one comes after: it waits until all of them are over, and its run has them
   * and their results by `run.after()`. A job that isn't there any more is over. Not with `ifTaken`.
   */
  readonly after?: readonly string[];
  /**
   * What comes of it when one of `after` fails for good or is cancelled. `fail`, the default: this one
   * has failed too, at once, and isn't run. `run`: it runs once all are over.
   */
  readonly ifAfterFails?: 'fail' | 'run';
  /**
   * Of the due jobs of a name, the higher first, and of one priority the longest due. A whole
   * number, below zero too. Defaults to 0.
   */
  readonly priority?: number;
  /** Not before so long from now. */
  readonly delayMs?: number;
  /** Not before this instant; instead of `delayMs`. */
  readonly runAt?: Instant;
  /** The transaction to write it in, where `query` doesn't find the open one itself. */
  readonly query?: Query;
}

/** One of `addMany`. */
export interface NewJobOptions extends Omit<AddOptions, 'ifTaken' | 'query'> {}

/** What a waiting job is to be instead. */
export interface ChangeOptions extends Omit<
  AddOptions,
  'key' | 'ifTaken' | 'onceMs' | 'after' | 'ifAfterFails'
> {
  readonly data?: unknown;
}

/** Which jobs `cancelMany` is about: all of a name, or of one group of it. */
export interface SelectOptions {
  readonly name: string;
  readonly group?: string;
}

/** Which failed jobs `retryMany` runs again. */
export interface RetryManyOptions extends SelectOptions {
  /** Those that failed since then. All that are kept unless it says so. */
  readonly since?: Instant;
}

export interface PauseOptions {
  /** When it ends by itself, within a second or so. Without it, `resume` ends it. */
  readonly until?: Instant;
}

export interface ListOptions {
  readonly name?: string;
  readonly key?: string;
  readonly group?: string;
  /** One, or some of them. */
  readonly state?: JobState | readonly JobState[];
  /** Those added before the job with this id: the last one of a page, for the next page. */
  readonly before?: string;
  /** Defaults to 100. */
  readonly limit?: number;
}

export const millisecondsAt = (instant: Instant): number =>
  instant instanceof Date ? instant.getTime() : instant.epochMilliseconds;

/** A timer takes no longer one. */
const LONGEST_MS = 2 ** 31 - 1;

/** JSON would make null of the rest, which is no time at all. */
export function finite(name: string, value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name}: a time, not ${String(value)}`);
  }

  return value;
}

/** A priority, as the table's column holds it. */
export function wholeNumber(name: string, value: number): number {
  if (!Number.isInteger(value) || Math.abs(value) > LONGEST_MS) {
    throw new RangeError(`${name}: a whole number, not ${String(value)}`);
  }

  return value;
}

/** Throws on a pause that is none; a function is asked as the runs fail. */
export function backoffOf(value: Backoff): Backoff {
  if (typeof value === 'number') {
    return positive('backoffMs', value);
  }

  if (typeof value !== 'function') {
    if (value.length === 0) {
      throw new RangeError('backoffMs: an empty list');
    }

    for (const attempt of value.keys()) {
      pauseAfter(value, attempt + 1, undefined);
    }
  }

  return value;
}

/** Throws on a number no option may be: 0 runs, a fraction of one, a timeout no timer can hold. */
export function positive(name: string, value: number): number {
  if (!Number.isInteger(value) || value < 1 || value > LONGEST_MS) {
    throw new RangeError(
      `${name}: a whole number from 1 to ${String(LONGEST_MS)}, not ${String(value)}`,
    );
  }

  return value;
}
