import type { JobHandler, JobRun } from './options.js';

/** A job of a batch: its data and its run, as a handler of one job has them. */
export interface BatchJob<Data = unknown> {
  readonly data: Data;
  readonly run: JobRun;
  /**
   * This job alone has failed, whatever comes of the batch: with the error its handler would throw,
   * a `JobPostponed` or a `JobUnrecoverable` too.
   */
  readonly fail: (error: unknown) => void;
}

/**
 * Runs many jobs at once. What it returns, if a list, is their results in the same order; what it
 * throws fails every job of the batch.
 */
export type BatchHandler<Data = unknown> = (batch: readonly BatchJob<Data>[]) => Promise<unknown>;

export interface BatchMember {
  /** Joins the batch, and is over with it. */
  readonly handler: JobHandler;
  /** The run is over. One that never joined, as its data didn't fit, is not waited for. */
  readonly leave: () => void;
}

/**
 * The runs of `count` jobs that share one call of `handler`, made once each has joined or left. To
 * the worker each is a run of its own: its claim, its timeout, its retries.
 */
export function newBatch(count: number, handler: BatchHandler): BatchMember[] {
  const joined: BatchJob[] = [];
  const complete = Promise.withResolvers<void>();
  let awaited = count;

  const outcome = complete.promise.then(() => (joined.length > 0 ? handler(joined) : undefined));

  // Each member that joined waits for it, and has its error; with none there is no error either.
  outcome.catch(() => undefined);

  function settle(): void {
    awaited--;

    if (awaited === 0) {
      complete.resolve();
    }
  }

  return Array.from({ length: count }, () => {
    let place: number | undefined;
    let left = false;
    let failure: { readonly error: unknown } | undefined;

    return {
      async handler(data, run) {
        if (place === undefined) {
          place = joined.length;
          joined.push({
            data,
            run,
            fail: (error) => {
              failure = { error };
            },
          });
          settle();
        }

        let results: unknown;

        try {
          results = await outcome;
        } catch (error) {
          throw failure ? failure.error : error;
        }

        if (failure) {
          throw failure.error;
        }

        return Array.isArray(results) ? (results[place] as unknown) : undefined;
      },

      leave() {
        if (place === undefined && !left) {
          left = true;
          settle();
        }
      },
    };
  });
}
