import type { AppState, AppStatus, Module } from './module.js';

/*
 * An app's life: its modules started in order, drained at once, stopped in reverse, a module that
 * fails to start undoing the rest.
 */

export interface Lifecycle {
  /** Where the app is, as it changes: what a module's `around` is given. */
  readonly state: AppState;
  start(): Promise<void>;
  drain(): Promise<void>;
  stop(): Promise<void>;
}

/** The life of an app over its modules, those added until it starts; what each does, `App` says. */
export function lifecycle(modules: readonly Module[], stopMs: number): Lifecycle {
  const started: Module[] = [];
  const state = { status: 'idle' as AppStatus };
  let stopping: Promise<void> | undefined;
  let draining: Promise<unknown[]> | undefined;
  // Whether `drain` was asked for, and threw its own errors: `stop` doesn't throw them again.
  let drainAsked = false;

  const stopStarted = async (): Promise<unknown[]> => {
    const failures: unknown[] = [];

    for (const module of started.toReversed()) {
      try {
        await within(() => module.stop?.(), module.stopMs ?? stopMs, module.name, 'stop');
      } catch (error) {
        failures.push(error);
      }
    }

    started.length = 0;

    return failures;
  };

  const drainStarted = (): Promise<unknown[]> => {
    draining ??= (async () => {
      state.status = 'stopping';

      const settled = await Promise.allSettled(
        started
          .filter((module) => module.drain)
          .map((module) =>
            within(() => module.drain?.(), module.stopMs ?? stopMs, module.name, 'drain'),
          ),
      );

      return settled.flatMap((one) => (one.status === 'rejected' ? [one.reason] : []));
    })();

    return draining;
  };

  return {
    state,

    async start() {
      if (state.status !== 'idle') {
        throw new TypeError(`The app is ${state.status}: it starts once`);
      }

      state.status = 'starting';

      for (const module of modules) {
        try {
          await module.start?.();
        } catch (error) {
          const failures = await stopStarted();

          state.status = 'stopped';

          if (failures.length > 0) {
            throw new AggregateError(
              [error, ...failures],
              `The module "${module.name}" didn't start, and some of those started didn't stop`,
              { cause: error },
            );
          }

          throw error;
        }

        started.push(module);
      }

      state.status = 'running';
    },

    async drain() {
      if (state.status === 'starting') {
        throw new TypeError('The app is starting: drain it once it has started');
      }

      if (draining === undefined && state.status !== 'running') {
        return;
      }

      drainAsked = true;

      const failures = await drainStarted();

      if (failures.length > 0) {
        throw new AggregateError(failures, "Some of the app's modules didn't drain");
      }
    },

    stop() {
      if (state.status === 'starting') {
        return Promise.reject(new TypeError('The app is starting: stop it once it has started'));
      }

      if (state.status === 'idle' || state.status === 'stopped') {
        state.status = 'stopped';

        return Promise.resolve();
      }

      stopping ??= (async () => {
        const drained = await drainStarted();
        const failures = [...(drainAsked ? [] : drained), ...(await stopStarted())];

        state.status = 'stopped';

        if (failures.length > 0) {
          throw new AggregateError(failures, "Some of the app's modules didn't stop");
        }
      })();

      return stopping;
    },
  };
}

/** A promise that rejects once its time is up. */
async function within(
  work: () => void | Promise<void>,
  ms: number,
  name: string,
  verb: 'drain' | 'stop',
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`The module "${name}" didn't ${verb} in ${String(ms)} ms`)),
      ms,
    );
  });

  try {
    await Promise.race([Promise.resolve().then(work), late]);
  } finally {
    clearTimeout(timer);
  }
}
