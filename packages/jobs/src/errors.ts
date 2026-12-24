/* What a handler throws to say how its run ended, and why a run was told to stop. */

export interface PostponeOptions {
  /**
   * No other job of the name begins till then either, in any process: for a provider that says no to
   * them all. Those under way go on.
   */
  readonly pause?: boolean;
}

/** Thrown by a handler: not now, run it again at `until`. Counts as no run, so no retry is spent. */
export class JobPostponed extends Error {
  override readonly name = 'JobPostponed';
  readonly until: Date;
  readonly pause: boolean;

  constructor(until: Date, { pause = false }: PostponeOptions = {}) {
    super(`Postponed until ${until.toISOString()}`);
    this.until = until;
    this.pause = pause;
  }
}

/** Thrown by a handler: running it again changes nothing, so it fails now, whatever runs are left. */
export class JobUnrecoverable extends Error {
  override readonly name = 'JobUnrecoverable';
}

const ABORTED = {
  timeout: 'The run is past its timeout',
  stopping: 'The process is stopping',
  cancelled: 'The job was cancelled',
  lost: 'The job was taken back',
} as const;

type AbortedBy = keyof typeof ABORTED;

/**
 * The `reason` of a run's signal: past its `timeoutMs`, the process is stopping, `jobs.cancel` was
 * called, or the job is no longer this run's (`lost`): it was taken back, and may run elsewhere.
 */
export class JobAborted extends Error {
  override readonly name = 'JobAborted';
  readonly reason: AbortedBy;

  constructor(reason: AbortedBy) {
    super(ABORTED[reason]);
    this.reason = reason;
  }
}
