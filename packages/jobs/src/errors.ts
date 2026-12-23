/* What a handler throws to say how its run ended, and why a run was told to stop. */

/** Thrown by a handler: not now, run it again at `until`. Counts as no run, so no retry is spent. */
export class JobPostponed extends Error {
  override readonly name = 'JobPostponed';
  readonly until: Date;

  constructor(until: Date) {
    super(`Postponed until ${until.toISOString()}`);
    this.until = until;
  }
}

/** Thrown by a handler: running it again changes nothing, so it fails now, whatever runs are left. */
export class JobUnrecoverable extends Error {
  override readonly name = 'JobUnrecoverable';
}

/** The `reason` of a run's signal: past its `timeoutMs`, or the process is stopping. */
export class JobAborted extends Error {
  override readonly name = 'JobAborted';
  readonly reason: 'timeout' | 'stopping';

  constructor(reason: 'timeout' | 'stopping') {
    super(reason === 'timeout' ? 'The run is past its timeout' : 'The process is stopping');
    this.reason = reason;
  }
}
