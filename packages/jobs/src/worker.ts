import type { Cron } from './cron.js';
import { cronFiresAt, nextFire, parseCron } from './cron.js';
import { JobAborted, JobPostponed, JobUnrecoverable } from './errors.js';
import type { HandleOptions, JobHandler, JobLog } from './options.js';
import type { Query } from './query.js';
import * as store from './store.js';
import type { ClaimedJob, DueSchedule, Limits, Retry } from './store.js';

/*
 * The worker of one process. It asks the table once a poll what is due (no connection of its own
 * for LISTEN, no NOTIFY lock on every commit) and is woken at once for a job this process added.
 * It claims with FOR UPDATE SKIP LOCKED, so any number of processes share the table. A schedule's
 * run is a row unique by name and second, and one the app made is moved on by the statement that adds
 * its job, so no process leads.
 *
 * A claim is renewed while its handler runs: another process takes the job only once this one let
 * go of it, by finishing, dying or running past the timeout.
 */

const CLEANUP_MS = 60 * 60_000;

/** Due for this long, a job has no handler in any process. */
const STRANDED_MS = 3 * 24 * 60 * 60_000;

/** A schedule's run missed while no process was up runs once at start, within a day. */
const CATCH_UP_SECONDS = 24 * 60 * 60;

/** The app's schedules moved on in one poll; the rest wait for the next. */
const SCHEDULES_A_POLL = 1000;

/** What a stop couldn't wait for runs again only once its process is surely gone. */
const HAND_BACK_MS = 15_000;

/** How long a run past its timeout stays claimed, to write down how it ended. */
const SETTLE_MS = 5000;

export interface Registration extends Pick<HandleOptions, 'onFailed'> {
  readonly handler: JobHandler;
  readonly concurrency: number;
  /** Undefined: none, and its jobs are taken with no lock. */
  readonly limits: Limits | undefined;
  readonly timeoutMs: number;
  readonly retry: Retry;
}

export interface WorkerDeps {
  readonly query: Query;
  readonly log: JobLog;
  readonly handlers: ReadonlyMap<string, Registration>;
  readonly schedules: ReadonlyMap<string, Cron>;
  readonly pollMs: number;
  readonly leaseMs: number;
  readonly stopGraceMs: number;
  readonly keepDoneMs: number;
  readonly keepFailedMs: number;
  readonly keepHistoryMs: number;
}

export interface Worker {
  /** False once it was told to stop. */
  start(): boolean;
  stop(): Promise<void>;
  /** Asks for due jobs now, not at the next poll. */
  wake(): void;
  polledAt(): Date | null;
}

interface Run {
  readonly name: string;
  readonly job: ClaimedJob;
  readonly abort: AbortController;
  readonly renewal: NodeJS.Timeout;
  readonly done: Promise<void>;
}

export function newWorker(deps: WorkerDeps): Worker {
  const { query, log, handlers, schedules, pollMs, leaseMs } = deps;

  const runs = new Set<Run>();
  const running = new Map<string, number>();
  /** The `onFailed` of lost jobs, which have no run to wait for them. */
  const telling = new Set<Promise<void>>();

  let loop: Promise<void> | null = null;
  let stopping: Promise<void> | null = null;
  let wakeUp: (() => void) | null = null;
  /** Woken while it was asking: what it was woken for may have come after the question. */
  let woken = false;
  let polledAt: Date | null = null;
  let failing = false;
  let lostCheckedAt = 0;
  let cleanedAt = 0;
  /** The last second whose schedules are written. */
  let ticksUntil = 0;

  function wake(): void {
    woken = true;
    wakeUp?.();
  }

  function pause(): Promise<void> {
    if (woken) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      const timer = setTimeout(resume, pollMs);

      function resume(): void {
        clearTimeout(timer);
        wakeUp = null;
        resolve();
      }

      wakeUp = resume;
    });
  }

  /* One poll after another, by design. */
  /* oxlint-disable no-await-in-loop */
  async function poll(): Promise<void> {
    while (!stopping) {
      woken = false;

      try {
        await look();
        polledAt = new Date();

        if (failing) {
          log('info', 'Polling again', {});
          failing = false;
        }
      } catch (error) {
        // Once an outage, not once a poll; and no hurry back to a database that is down.
        woken = false;

        if (!failing) {
          log('error', 'Polling failed', { error: messageOf(error) });
          failing = true;
        }
      }

      if (!stopping) {
        await pause();
      }
    }
  }

  async function look(): Promise<void> {
    const now = Date.now();

    if (now - lostCheckedAt >= leaseMs / 4) {
      await takeBackLost();
      lostCheckedAt = now;
    }

    if (now - cleanedAt >= CLEANUP_MS) {
      await cleanUp();
      cleanedAt = now;
    }

    await writeTicks(Math.floor(now / 1000));
    await fireSchedules();

    for (const name of await store.findDueNames(query)) {
      const registration = handlers.get(name);

      // No handler here: another version's job, left for a process that has it.
      if (registration && !stopping) {
        await claim(name, registration);
      }
    }
  }

  async function claim(name: string, registration: Registration): Promise<void> {
    const free = registration.concurrency - (running.get(name) ?? 0);

    if (free <= 0) {
      return;
    }

    const lease = Math.min(leaseMs, registration.timeoutMs + SETTLE_MS);

    const jobs =
      registration.limits === undefined
        ? await store.claimJobs(query, name, free, lease)
        : await store.claimLimitedJobs(query, name, free, lease, registration.limits);

    for (const job of jobs) {
      if (stopping) {
        // Taken as the stop began: it was told to no one.
        await store.returnJob(query, job, { delayMs: 0 });
      } else {
        begin(name, job, registration);
      }
    }
  }

  async function fireSchedules(): Promise<void> {
    for (const due of await store.findDueSchedules(query, SCHEDULES_A_POLL)) {
      const next = nextOf(due);

      // One it can't read, of a newer version or a zone this Node doesn't know, stops no other.
      await (next === undefined
        ? store.putOffSchedule(query, due)
        : store.fireSchedule(query, due, next));
    }
  }

  /** The time after this one, whatever was missed: that is one job, not one for each time. */
  function nextOf(due: DueSchedule): number | undefined {
    try {
      return nextFire(parseCron(due.pattern, due.timeZone), due.now);
    } catch (error) {
      log('error', 'Schedule not read, put off by an hour', {
        job: due.name,
        key: due.key,
        error: messageOf(error),
      });

      return undefined;
    }
  }

  async function takeBackLost(): Promise<void> {
    for (const name of await store.findLostNames(query)) {
      const registration = handlers.get(name);

      if (!registration) {
        await store.releaseLostJobs(query, name);
        continue;
      }

      for (const job of await store.takeBackLostJobs(query, name, registration.retry)) {
        log('warn', 'Job lost: its process died, or it ran past its timeout', {
          job: name,
          id: job.id,
          state: job.state,
        });

        if (job.state === 'failed') {
          // Not waited for: the app's code may take long, and the poll is every job's.
          const told = tellFailed(name, registration, job.data, 'Lost too often').finally(() => {
            telling.delete(told);
          });

          telling.add(told);
        }
      }
    }
  }
  /* oxlint-enable no-await-in-loop */

  async function cleanUp(): Promise<void> {
    // First: it counts the jobs that are deleted next.
    await store.recordHistory(query);
    await store.deleteHistory(query, deps.keepHistoryMs);
    await store.deleteFinishedJobs(query, deps.keepDoneMs, deps.keepFailedMs);

    const stranded = await store.failStrandedJobs(query, STRANDED_MS, [...handlers.keys()]);

    if (stranded > 0) {
      log('warn', 'Jobs that no process has a handler of: failed', { count: stranded });
    }
  }

  /** The latest due second of each schedule since the last look, or in the day before the start. */
  async function writeTicks(second: number): Promise<void> {
    if (schedules.size === 0 || second <= ticksUntil) {
      return;
    }

    const from = Math.max(ticksUntil + 1, second - CATCH_UP_SECONDS + 1);

    const due = [...schedules].flatMap(([name, cron]) => {
      const at = latestDue(cron, from, second);

      return at === undefined ? [] : [{ name, at }];
    });

    await Promise.all(due.map(({ name, at }) => store.insertTick(query, name, at)));

    ticksUntil = second;
  }

  function begin(name: string, job: ClaimedJob, registration: Registration): void {
    const { timeoutMs } = registration;
    const abort = new AbortController();
    const fields = { job: name, id: job.id, attempt: job.attempts };

    running.set(name, (running.get(name) ?? 0) + 1);

    const timeout = setTimeout(() => {
      log('warn', 'Job past its timeout: told to stop', { ...fields, timeoutMs });
      abort.abort(new JobAborted('timeout'));
    }, timeoutMs);

    const renewal = keepClaimed(job, Date.now() + timeoutMs + SETTLE_MS, fields);

    const done = execute(name, job, registration, abort.signal)
      .catch((error: unknown) => {
        // How it ended isn't written: its claim runs out, and it is taken back as lost.
        log('error', 'Job ended, not recorded', { ...fields, error: messageOf(error) });
      })
      .finally(() => {
        clearTimeout(timeout);
        clearInterval(renewal);
        running.set(name, (running.get(name) ?? 1) - 1);
        runs.delete(run);
        wake();
      });

    const run: Run = { name, job, abort, renewal, done };

    runs.add(run);
  }

  function keepClaimed(
    job: ClaimedJob,
    deadline: number,
    fields: Readonly<Record<string, unknown>>,
  ): NodeJS.Timeout {
    const renewal = setInterval(() => {
      const left = deadline - Date.now();

      if (left <= 0) {
        clearInterval(renewal);
        return;
      }

      store.renewJob(query, job, Math.min(leaseMs, left)).then(
        (kept) => {
          // A run that just ended isn't its own any more either: only one still going is news.
          if (!kept && [...runs].some((run) => run.job === job)) {
            clearInterval(renewal);
            log('warn', 'Job taken back while it still runs', fields);
          }
        },
        (error: unknown) => {
          log('warn', 'Claim not renewed', { ...fields, error: messageOf(error) });
        },
      );
    }, leaseMs / 3);

    return renewal;
  }

  async function execute(
    name: string,
    job: ClaimedJob,
    registration: Registration,
    signal: AbortSignal,
  ): Promise<void> {
    try {
      await registration.handler(job.data, {
        id: job.id,
        attempt: job.attempts,
        lastAttempt: job.attempts >= registration.retry.attempts,
        createdAt: new Date(job.createdAt),
        signal,
      });
    } catch (error) {
      await settle(name, job, registration, signal, error);
      return;
    }

    await store.completeJob(query, job);
  }

  async function settle(
    name: string,
    job: ClaimedJob,
    registration: Registration,
    signal: AbortSignal,
    error: unknown,
  ): Promise<void> {
    if (error instanceof JobPostponed) {
      await store.returnJob(query, job, { at: error.until.getTime() });
      return;
    }

    const final = error instanceof JobUnrecoverable;
    const reason: unknown = signal.reason;

    if (!final && reason instanceof JobAborted && reason.reason === 'stopping') {
      await store.returnJob(query, job, { delayMs: 0 });
      return;
    }

    // What a handler throws once aborted is often only "aborted": the timeout says why.
    const message = !final && reason instanceof JobAborted ? reason.message : messageOf(error);
    const fields = { job: name, id: job.id, attempt: job.attempts, error: message };

    if (!final && job.attempts < registration.retry.attempts) {
      if (await store.retryJobLater(query, job, message, registration.retry)) {
        log('warn', 'Job failed, will run again', fields);
      }

      return;
    }

    if (await store.failJob(query, job, message)) {
      log('error', 'Job failed for good', fields);
      await tellFailed(name, registration, job.data, message);
    }
  }

  async function tellFailed(
    name: string,
    { onFailed }: Registration,
    data: unknown,
    error: string,
  ): Promise<void> {
    try {
      await onFailed?.(data, error);
    } catch (failure) {
      log('error', 'onFailed failed', { job: name, error: messageOf(failure) });
    }
  }

  async function end(): Promise<void> {
    for (const run of runs) {
      run.abort.abort(new JobAborted('stopping'));
    }

    // The runs once the loop is over: it may still be taking one.
    const finished = await within(
      deps.stopGraceMs,
      Promise.resolve(loop).then(() =>
        Promise.all([...telling, ...[...runs].map((run) => run.done)]),
      ),
    );

    if (finished) {
      return;
    }

    await Promise.all(
      [...runs].map(async ({ name, job, renewal }) => {
        clearInterval(renewal);
        log('warn', 'Job still running at stop: handed back', { job: name, id: job.id });

        // The database gone too: its claim runs out, and it is taken back as lost.
        await store.returnJob(query, job, { delayMs: HAND_BACK_MS }).catch(() => undefined);
      }),
    );
  }

  return {
    start() {
      if (stopping) {
        return false;
      }

      loop ??= poll();

      return true;
    },
    stop() {
      // Set before `end` runs, as the loop reads it.
      stopping ??= Promise.resolve().then(end);
      wake();

      return stopping;
    },
    wake,
    polledAt: () => polledAt,
  };
}

function latestDue(cron: Cron, from: number, to: number): number | undefined {
  for (let at = to; at >= from; at--) {
    if (cronFiresAt(cron, at)) {
      return at;
    }
  }

  return undefined;
}

/** Whether the work was over within `ms`. */
async function within(ms: number, work: Promise<unknown>): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;

  const late = new Promise<false>((resolve) => {
    timer = setTimeout(() => {
      resolve(false);
    }, ms);
  });

  try {
    return await Promise.race([work.then(() => true), late]);
  } finally {
    clearTimeout(timer);
  }
}

function messageOf(error: unknown): string {
  if (error instanceof AggregateError && error.errors.length > 0) {
    return `${error.message}: ${error.errors.map(messageOf).join('; ')}`;
  }

  return error instanceof Error ? error.message : String(error);
}
