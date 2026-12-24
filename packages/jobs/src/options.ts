import type { Query } from './query.js';

/** Where the queue says what went wrong, and that it started. */
export type JobLog = (
  level: 'info' | 'warn' | 'error',
  message: string,
  fields: Readonly<Record<string, unknown>>,
) => void;

export interface JobsOptions {
  readonly query: Query;
  /** Defaults to the console, warnings and errors alone. */
  readonly log?: JobLog;
  /** How often a process asks what is due; a job it added itself starts at once. Defaults to 1 s. */
  readonly pollMs?: number;
  /**
   * How long a run is its process's without a word: it is renewed while it goes, so a job whose
   * process died is taken back within this and a quarter more. Defaults to a minute.
   */
  readonly leaseMs?: number;
  /** How long `stop` waits for the runs under way, told to stop at its start. Defaults to 25 s. */
  readonly stopGraceMs?: number;
  /** How long a job that is done or cancelled is kept. Defaults to 7 days; more than a day, a schedule's own memory. */
  readonly keepDoneMs?: number;
  /** How long a job that failed for good is kept. Defaults to 28 days. */
  readonly keepFailedMs?: number;
  /** How long `history` goes back. Defaults to 90 days. */
  readonly keepHistoryMs?: number;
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
}

/**
 * `data` is as JSON gives it back, and may be from a version of the app before this one: check it.
 * What it returns is the job's `result`, kept as JSON as long as the job is.
 */
export type JobHandler = (data: unknown, run: JobRun) => Promise<unknown>;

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
  /** Runs before the job fails for good. Defaults to 5. */
  readonly attempts?: number;
  /** The pause before the second run, doubling after each, to a day at most. Defaults to a minute. */
  readonly backoffMs?: number;
  /** How long a run may take: past it, its signal aborts and it counts as failed. Defaults to 15 minutes. */
  readonly timeoutMs?: number;
  /** Once a job has failed for good. Best effort: not called if the process dies just then. */
  readonly onFailed?: (data: unknown, error: string) => Promise<void> | void;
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
export interface AddOptions extends Pick<HandleOptions, 'attempts' | 'backoffMs' | 'timeoutMs'> {
  /** Adds nothing while a job of the name with this key waits or runs. */
  readonly key?: string;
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

export const millisecondsAt = (instant: Instant): number =>
  instant instanceof Date ? instant.getTime() : instant.epochMilliseconds;

/** A timer takes no longer one. */
const LONGEST_MS = 2 ** 31 - 1;

/** A priority, as the table's column holds it. */
export function wholeNumber(name: string, value: number): number {
  if (!Number.isInteger(value) || Math.abs(value) > LONGEST_MS) {
    throw new RangeError(`${name}: a whole number, not ${String(value)}`);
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
