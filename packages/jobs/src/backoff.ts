/**
 * The pause before a job's next run. A number: before the second run, doubling after each, ±20 %,
 * to a day at most. A list: one after each run that failed, the last for all the rest, as they are.
 * A function: what it returns, told which run failed and what it threw.
 */
export type Backoff = number | readonly number[] | ((attempt: number, error: unknown) => number);

/** ±20 %, so jobs that failed together (the database, a provider) don't come back together. */
const JITTER = 0.2;

/** Doubling stops here: a day. */
const LONGEST_PAUSE_MS = 24 * 60 * 60_000;

/** `attempt` is the run that failed: 1, the first. Throws on what is no pause. */
export function pauseAfter(backoff: Backoff, attempt: number, error: unknown): number {
  if (typeof backoff === 'number') {
    return (
      Math.min(LONGEST_PAUSE_MS, backoff * 2 ** (attempt - 1)) *
      (1 - JITTER + Math.random() * 2 * JITTER)
    );
  }

  const pause =
    typeof backoff === 'function'
      ? backoff(attempt, error)
      : (backoff[attempt - 1] ?? backoff.at(-1));

  if (typeof pause !== 'number' || !Number.isFinite(pause) || pause < 0) {
    throw new RangeError(`backoffMs: milliseconds, not ${String(pause)}`);
  }

  return pause;
}
