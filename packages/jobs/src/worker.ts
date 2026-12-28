import { pauseAfter } from './backoff.js';
import type { BatchHandler, BatchMember } from './batch.js';
import { newBatch } from './batch.js';
import type { Cron } from './cron.js';
import { cronFiresAt, nextFire, parseCron } from './cron.js';
import { JobAborted, JobPostponed, JobUnrecoverable } from './errors.js';
import type {
  HandleOptions,
  JobEvent,
  JobHandler,
  JobLog,
  JobRun,
  JobsOptions,
} from './options.js';
import type { Query } from './query.js';
import * as store from './store.js';
import type { ClaimedJob, DueSchedule, JobState, Limits, LostRun, Retry } from './store.js';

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

/** The jobs released from those they came after in one look; the rest wait for the next. */
const RELEASED_A_LOOK = 1000;

/** The lost runs of a name taken back in one look; the rest wait for the next. */
const LOST_A_LOOK = 1000;

/** The pause where the app's own `backoffMs` threw. */
export const BACKOFF_MS = 60_000;

/** What a stop couldn't wait for runs again only once its process is surely gone. */
const HAND_BACK_MS = 15_000;

/** How long a run past its timeout stays claimed, to write down how it ended. */
const SETTLE_MS = 5000;

export interface Registration extends Pick<HandleOptions, 'onFailed'> {
  readonly handler: JobHandler;
  /** Its jobs run together; `handler` then only reads the data of each. */
  readonly batch?: { readonly size: number; readonly handler: BatchHandler };
  readonly concurrency: number;
  /** Undefined: none, and its jobs are taken with no lock. */
  readonly limits: Limits | undefined;
  readonly timeoutMs: number;
  readonly retry: Retry;
}

export interface WorkerDeps extends Pick<JobsOptions, 'around' | 'onEvent'> {
  readonly query: Query;
  /** A transaction of the app's, by the time `query` goes by. */
  readonly timed: (query: Query) => Query;
  /** The time schedules are due by: a test's own where it has a clock. The worker's pace is real. */
  readonly now: () => number;
  readonly log: JobLog;
  readonly handlers: ReadonlyMap<string, Registration>;
  readonly schedules: ReadonlyMap<string, Cron>;
  readonly pollMs: number;
  readonly leaseMs: number;
  readonly stopGraceMs: number;
  /** Of it, before the runs are told. */
  readonly stopSignalMs: number;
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
  /** As `wake`, and looks which of the runs under way are to stop. */
  watch(): void;
  polledAt(): Date | null;
}

interface Run {
  readonly name: string;
  readonly job: ClaimedJob;
  readonly abort: AbortController;
  readonly renewal: NodeJS.Timeout;
  readonly done: Promise<void>;
  /** Until its handler is over: from then on its job is let go by this process itself. */
  handling: boolean;
  /** Written down as done in a transaction of the app's, which may be undone yet. */
  completed: boolean;
}

/** Each kind of event without what `tell` says of them all. */
type EventOf = JobEvent extends infer Event
  ? Event extends JobEvent
    ? Omit<Event, 'name' | 'id' | 'attempt'>
    : never
  : never;

export function newWorker(deps: WorkerDeps): Worker {
  const { query, log, handlers, schedules, pollMs, leaseMs, around, onEvent } = deps;

  const runs = new Set<Run>();
  /** Of a name with batches, how many batches. */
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
  let watchedAt = 0;
  /** The last second whose schedules are written. */
  let ticksUntil = 0;

  function wake(): void {
    woken = true;
    wakeUp?.();
  }

  function watch(): void {
    watchedAt = 0;
    wake();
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

    // A look comes after each run too: twice in a poll's time at most, as a timer may be a little early.
    if (now - watchedAt >= pollMs / 2) {
      watchedAt = now;
      await watchRuns();
      await store.endPauses(query);
      await store.promoteJobs(query);
      await releaseJobs();
    }

    if (now - lostCheckedAt >= leaseMs / 4) {
      await takeBackLost();
      lostCheckedAt = now;
    }

    if (now - cleanedAt >= CLEANUP_MS) {
      await cleanUp();
      cleanedAt = now;
    }

    await writeTicks(Math.floor(deps.now() / 1000));
    await fireSchedules();

    for (const name of await store.findDueNames(query, [...handlers.keys()])) {
      const registration = handlers.get(name);

      if (registration && !stopping) {
        await claim(name, registration);
      }
    }
  }

  /** Tells the runs whose job was cancelled, or is another's by now, to stop. */
  async function watchRuns(): Promise<void> {
    const watched = [...runs].filter(({ handling }) => handling);

    if (watched.length === 0) {
      return;
    }

    const held = new Map(
      (
        await store.findHeldJobs(
          query,
          watched.map(({ job }) => job.id),
        )
      ).map((job) => [job.id, job]),
    );

    for (const run of watched) {
      const job = held.get(run.job.id);

      if (job?.claims !== run.job.claims) {
        lose(run);
      } else if (job.cancelled) {
        run.abort.abort(new JobAborted('cancelled'));
      }
    }
  }

  /** Those that came after jobs that are over. */
  async function releaseJobs(): Promise<void> {
    for (const { name, error, ...job } of await store.releaseJobs(query, RELEASED_A_LOOK)) {
      const registration = handlers.get(name);

      log('error', 'Job failed for good', { job: name, id: job.id, error });
      tell(name, job, { type: 'failed', error: new Error(error) });

      if (registration) {
        tellFailedLater(name, registration, job.data, error);
      }
    }
  }

  /** Its job is no longer its own. One whose handler is over let go of it itself. */
  function lose(run: Run): void {
    if (!run.handling) {
      return;
    }

    clearInterval(run.renewal);

    if (!run.abort.signal.aborted) {
      log('warn', 'Job taken back while it still runs: told to stop', {
        job: run.name,
        id: run.job.id,
        attempt: run.job.attempts,
      });
      run.abort.abort(new JobAborted('lost'));
    }
  }

  async function claim(name: string, registration: Registration): Promise<void> {
    const { batch } = registration;
    const size = batch?.size ?? 1;
    const free = (registration.concurrency - (running.get(name) ?? 0)) * size;

    if (free <= 0) {
      return;
    }

    const lease = { leaseMs, timeoutMs: registration.timeoutMs, settleMs: SETTLE_MS };

    const jobs =
      registration.limits === undefined
        ? await store.claimJobs(query, name, free, lease)
        : await store.claimLimitedJobs(query, name, free, lease, registration.limits);

    for (let first = 0; first < jobs.length; first += size) {
      const together = jobs.slice(first, first + size);

      if (stopping) {
        // Taken as the stop began: they were told to no one.
        await Promise.all(together.map((job) => store.returnJob(query, job, { delayMs: 0 })));
      } else {
        beginTogether(name, together, registration);
      }
    }
  }

  /** The runs of a batch, or the one run where there is none: one place of the name's `concurrency`. */
  function beginTogether(
    name: string,
    jobs: readonly ClaimedJob[],
    registration: Registration,
  ): void {
    const { batch } = registration;
    const members = batch ? newBatch(jobs.length, batch.handler) : [];
    let going = jobs.length;

    running.set(name, (running.get(name) ?? 0) + 1);

    for (const [place, job] of jobs.entries()) {
      begin(name, job, registration, members[place], () => {
        going--;

        if (going === 0) {
          running.set(name, (running.get(name) ?? 1) - 1);
        }
      });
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

      await takeBack(name, registration, await store.findLostRuns(query, name, LOST_A_LOOK));
    }
  }
  /* oxlint-enable no-await-in-loop */

  /** As failed runs. */
  async function takeBack(
    name: string,
    registration: Registration,
    lost: readonly LostRun[],
  ): Promise<void> {
    const error = new Error('Lost: its process died, or it ran past its timeout');

    const failed = lost.map((job) => {
      const { attempts, backoff } = retryOf(job, registration);
      const final = job.attempts >= attempts;

      return { job, final, pauseMs: final ? 0 : pauseOf(name, job, backoff, error) };
    });

    const states = await store.takeBackRuns(
      query,
      failed.map(({ job: { id, claims }, final, pauseMs }) => ({ id, claims, final, pauseMs })),
      error.message,
    );

    for (const { job, pauseMs } of failed) {
      const state = states.get(job.id);

      if (state === undefined) {
        // Another process was first.
        continue;
      }

      log('warn', 'Job lost: its process died, or it ran past its timeout', {
        job: name,
        id: job.id,
        state,
      });
      tellEnd(name, job, state, error, pauseMs);

      if (state === 'failed') {
        tellFailedLater(name, registration, job.data, 'Lost too often');
      }
    }
  }

  /** Not waited for by the poll: the app's code may take long, and the poll is every job's. */
  function tellFailedLater(
    name: string,
    registration: Registration,
    data: unknown,
    error: string,
  ): void {
    const told = tellFailed(name, registration, data, error).finally(() => {
      telling.delete(told);
    });

    telling.add(told);
  }

  /** The app's own function may throw: its job is still to run again. */
  function pauseOf(name: string, job: LostRun, backoff: Retry['backoff'], error: unknown): number {
    try {
      return pauseAfter(backoff, job.attempts, error);
    } catch (failure) {
      log('error', 'backoffMs failed: a pause of its own taken', {
        job: name,
        id: job.id,
        error: messageOf(failure),
      });

      return pauseAfter(BACKOFF_MS, job.attempts, error);
    }
  }

  function tell(name: string, job: Pick<LostRun, 'id' | 'attempts'>, event: EventOf): void {
    try {
      onEvent?.({ name, id: job.id, attempt: job.attempts, ...event });
    } catch (error) {
      log('error', 'onEvent failed', { job: name, error: messageOf(error) });
    }
  }

  /** Of a run that failed, by where its job stands since. */
  function tellEnd(
    name: string,
    job: LostRun,
    state: JobState | null,
    error: unknown,
    pauseMs: number,
  ): void {
    if (state === 'waiting') {
      tell(name, job, { type: 'retrying', error, pauseMs });
    } else if (state === 'failed') {
      tell(name, job, { type: 'failed', error });
    } else if (state === 'cancelled') {
      tell(name, job, { type: 'cancelled' });
    }
  }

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

  function begin(
    name: string,
    job: ClaimedJob,
    handled: Registration,
    member: BatchMember | undefined,
    ended: () => void,
  ): void {
    // What the job was added with goes before its handler's own.
    const registration: Registration = {
      ...handled,
      timeoutMs: job.timeoutMs ?? handled.timeoutMs,
      retry: retryOf(job, handled),
      ...(member && {
        handler: async (data, run) => member.handler(await handled.handler(data, run), run),
      }),
    };

    const { timeoutMs } = registration;
    const abort = new AbortController();
    const fields = { job: name, id: job.id, attempt: job.attempts };

    const timeout = setTimeout(() => {
      log('warn', 'Job past its timeout: told to stop', { ...fields, timeoutMs });
      abort.abort(new JobAborted('timeout'));
    }, timeoutMs);

    const renewal = keepClaimed(job, Date.now() + timeoutMs + SETTLE_MS, fields);

    // A step later, when `run` is there.
    const done = Promise.resolve()
      .then(() => execute(run, registration, member))
      .catch((error: unknown) => {
        // How it ended isn't written: its claim runs out, and it is taken back as lost.
        log('error', 'Job ended, not recorded', { ...fields, error: messageOf(error) });
      })
      .finally(() => {
        clearTimeout(timeout);
        clearInterval(renewal);
        runs.delete(run);
        ended();
        wake();
      });

    const run: Run = { name, job, abort, renewal, done, handling: true, completed: false };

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
          const run = kept ? undefined : [...runs].find((other) => other.job === job);

          if (run) {
            lose(run);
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
    run: Run,
    registration: Registration,
    member: BatchMember | undefined,
  ): Promise<void> {
    const { name, job } = run;
    const { signal } = run.abort;
    const began = performance.now();
    let { progress } = job;
    let result: unknown;

    const tellCompleted = (): void => {
      if (run.completed) {
        tell(name, job, { type: 'done', runMs: Math.round(performance.now() - began) });
      }
    };

    const given: JobRun = {
      id: job.id,
      attempt: job.attempts,
      lastAttempt: job.attempts >= registration.retry.attempts,
      createdAt: new Date(job.createdAt),
      signal,
      get progress() {
        return progress;
      },
      report: async (reported) => {
        await store.reportProgress(query, job, jsonOf(reported));
        progress = reported;
      },
      complete: async ({ result: made, query: transaction = query } = {}) => {
        if ((await store.completeJob(deps.timed(transaction), job, jsonOf(made))) === null) {
          throw new JobAborted('lost');
        }

        // The transaction may hold the job's row or have let go of it: no news of it is a loss.
        run.handling = false;
        run.completed = true;
      },
      after: () =>
        job.after.length > 0 ? store.findJobsOf(query, job.after) : Promise.resolve([]),
    };

    const handle = (): Promise<unknown> => registration.handler(job.data, given);

    tell(name, job, { type: 'started' });

    try {
      result = await (around ? around({ name, data: job.data, run: given }, handle) : handle());
    } catch (error) {
      run.handling = false;
      member?.leave();

      if ((await settle(run, registration, error)) === null) {
        tellCompleted();
      }

      return;
    }

    run.handling = false;
    // Where `around` never called the rest of the run.
    member?.leave();

    // Of one that `complete` wrote down, it changes nothing: only where that was undone.
    if ((await store.completeJob(query, job, resultOf(name, job, result))) === 'done') {
      run.completed = true;
    }

    tellCompleted();
  }

  /** The work is done: a result that no JSON holds is left out, not a reason to do it again. */
  function resultOf(name: string, job: ClaimedJob, result: unknown): string {
    try {
      return jsonOf(result);
    } catch (error) {
      log('warn', 'Job done, its result not kept', {
        job: name,
        id: job.id,
        error: messageOf(error),
      });

      return 'null';
    }
  }

  /** Where the job stands then; null: it is the run's no more, or done by `complete`. */
  async function settle(
    run: Run,
    registration: Registration,
    error: unknown,
  ): Promise<JobState | null> {
    const { name, job } = run;
    const { signal } = run.abort;
    const final = error instanceof JobUnrecoverable;
    const reason: unknown = signal.reason;

    if (error instanceof JobPostponed) {
      // Before the job is let go: it isn't there for another run in between.
      if (error.pause && (await store.pauseQueue(query, name, error.until.getTime()))) {
        log('warn', 'Jobs paused by a run', { job: name, id: job.id, until: error.until });
      }

      return tellReturned(
        name,
        job,
        await store.returnJob(query, job, { at: error.until.getTime() }),
      );
    }

    if (!final && reason instanceof JobAborted && reason.reason === 'stopping') {
      return tellReturned(name, job, await store.returnJob(query, job, { delayMs: 0 }));
    }

    // What a handler throws once aborted is often only "aborted": the timeout says why.
    const message = !final && reason instanceof JobAborted ? reason.message : messageOf(error);
    const fields = { job: name, id: job.id, attempt: job.attempts, error: message };

    const { attempts, backoff } = registration.retry;
    const again = !final && job.attempts < attempts;
    const pauseMs = again ? pauseOf(name, job, backoff, error) : 0;

    const state = again
      ? await store.retryJobLater(query, job, message, pauseMs)
      : await store.failJob(query, job, message);

    tellEnd(name, job, state, error, pauseMs);
    logCancelled(name, job, state);

    if (state === 'waiting') {
      log('warn', 'Job failed, will run again', fields);
    } else if (state === 'failed') {
      log('error', 'Job failed for good', fields);
      await tellFailed(name, registration, job.data, message);
    }

    return state;
  }

  function tellReturned(name: string, job: ClaimedJob, state: JobState | null): JobState | null {
    logCancelled(name, job, state);

    if (state !== null) {
      tell(name, job, { type: state === 'cancelled' ? 'cancelled' : 'returned' });
    }

    return state;
  }

  function logCancelled(name: string, job: ClaimedJob, state: JobState | null): void {
    if (state === 'cancelled') {
      log('info', 'Job cancelled', { job: name, id: job.id, attempt: job.attempts });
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
    const tellAll = (): void => {
      for (const run of runs) {
        run.abort.abort(new JobAborted('stopping'));
      }
    };

    let signal: NodeJS.Timeout | undefined;

    if (deps.stopSignalMs > 0) {
      signal = setTimeout(tellAll, deps.stopSignalMs);
    } else {
      tellAll();
    }

    // The runs once the loop is over: it may still be taking one.
    const finished = await within(
      deps.stopGraceMs,
      Promise.resolve(loop).then(() =>
        Promise.all([...telling, ...[...runs].map((run) => run.done)]),
      ),
    );

    clearTimeout(signal);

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
    watch,
    polledAt: () => polledAt,
  };
}

/** What a job was added with goes before what its handler has. */
const retryOf = (job: LostRun, { retry }: Registration): Retry => ({
  attempts: job.maxAttempts ?? retry.attempts,
  backoff: job.backoff ?? retry.backoff,
});

/** What isn't there at all, `undefined` or a function, is JSON's null. */
export const jsonOf = (value: unknown): string =>
  (JSON.stringify(value) as string | undefined) ?? 'null';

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
