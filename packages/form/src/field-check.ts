import type { FieldRef, SubmitResult } from './use-form.js';
import { read, same } from './values.js';

/** What a check knows of the value that stands in its field now. */
export interface FieldCheckState<Taken> {
  /** The check is on its way; the pause before it doesn't count. */
  readonly checking: boolean;
  /** The check's result when it took this value: that a name is free, what a code gives. */
  readonly passed: Taken | undefined;
}

type Passed<Result> = Extract<Result, { ok: true }>;

/** How a value is checked: a client's result as it is, or nothing where there is nothing to say. */
export type CheckValue<Value, Result extends SubmitResult> = (
  value: NonNullable<Value>,
  signal: AbortSignal,
) => Promise<Result | void>;

const idle = { checking: false, passed: undefined } as const;

/** Nothing to ask about: an empty field is the schema's to refuse. */
const isBlank = (value: unknown) =>
  value === null || value === undefined || (typeof value === 'string' && value.trim() === '');

/**
 * A check of one field outside a submit, apart from React: `useFieldCheck` is its hook. It hears
 * the form's store itself, so a value changed stops the check of the last one there and then, and
 * no answer comes to a value it isn't about.
 */
export function createFieldCheck<Value, Result extends SubmitResult>() {
  type State = FieldCheckState<Passed<Result>>;

  let state: State = idle;
  let field: FieldRef<Value> | undefined;
  let check: CheckValue<Value, Result> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: { value: unknown; stop: AbortController; answer: Promise<void> } | undefined;
  /** The value the field started with, which isn't the person's to answer for: their own name is taken. */
  let start: { value: unknown } | undefined;
  /** The last value answered, and with what: a row of a list that moves keeps it. */
  let answered: { value: unknown; passed: State['passed'] } | undefined;
  const listeners = new Set<() => void>();

  const show = (next: State) => {
    if (next.checking !== state.checking || next.passed !== state.passed) {
      state = next;
      listeners.forEach((listener) => listener());
    }
  };

  /** What stands for a value nothing is asked about now. */
  const showAnswered = (value: unknown) =>
    show(
      answered && same(answered.value, value) ? { checking: false, passed: answered.passed } : idle,
    );

  /** Stops what is under way, the pause or the check itself: its answer no longer matters. */
  const stop = () => {
    clearTimeout(timer);
    timer = undefined;

    if (running) {
      running.stop.abort();
      running = undefined;
      show(idle);
    }
  };

  /** Asks about a value now, and tells the form what it is refused for. */
  async function ask(
    { core, path }: FieldRef<Value>,
    value: NonNullable<Value>,
    signal: AbortSignal,
  ) {
    try {
      const result = await check?.(value, signal);

      if (signal.aborted) {
        return;
      }

      const passed = result?.ok ? (result as Passed<Result>) : undefined;

      running = undefined;
      answered = { value, passed };
      show({ checking: false, passed });
      core.refuse(path, result && !result.ok ? result.error.detail : undefined);
    } catch (error) {
      // Stopped, it was to throw. Otherwise nothing is known of the value, and the error is the caller's.
      if (!signal.aborted) {
        running = undefined;
        show(idle);

        throw error;
      }
    }
  }

  /** Checks the value now, with no pause: nothing where it's empty or the schema refuses it. */
  const run = async (): Promise<void> => {
    if (!field) {
      return;
    }

    const value = read(field.core.get().values, field.path) as Value;

    // One at a time: a field left for its own button is one check, not two.
    if (running && same(running.value, value)) {
      await running.answer;

      return;
    }

    stop();

    if (isBlank(value) || !field.core.takes(field.path)) {
      return;
    }

    const stopper = new AbortController();

    answered = undefined;
    // Before the check is called, so whatever it does at once finds itself under way.
    const now = { value, stop: stopper, answer: Promise.resolve() };

    running = now;
    show({ checking: true, passed: undefined });
    now.answer = ask(field, value as NonNullable<Value>, stopper.signal);
    await now.answer;
  };

  /** Follows a field until the returned call, checking what is typed after a pause (`false`: only by `run`). */
  function watch(next: FieldRef<Value>, delay: number | false) {
    const { core, path } = next;
    const valueNow = () => read(core.get().values, path);
    const initialNow = () => read(core.get().initial, path);

    let seen = valueNow();
    let { pending } = core.get();

    /** The form's own value now, or the one the field started with, is no one's to ask about. */
    const isOwn = () =>
      same(seen, initialNow()) || (start !== undefined && same(start.value, seen));

    const later = () => {
      clearTimeout(timer);
      timer = undefined;

      if (delay !== false && !isBlank(seen) && !isOwn()) {
        timer = setTimeout(() => void run(), delay);
      }
    };

    field = next;

    if (!start && same(seen, initialNow())) {
      start = { value: seen };
    }

    showAnswered(seen);

    // Here with a value no one has asked about: a field shown again, a row at its new place.
    if (!(answered && same(answered.value, seen))) {
      later();
    }

    const unsubscribe = core.subscribe(() => {
      const value = valueNow();
      const sent = core.get().pending && !pending;

      ({ pending } = core.get());

      if (!same(value, seen)) {
        seen = value;
        stop();
        showAnswered(value);

        // A reset, or what was saved: the new starting point, as the first one.
        if (same(value, initialNow())) {
          start = { value };
        }

        later();
      } else if (sent) {
        // The server checks it with the rest, and a name it has just given would be taken.
        stop();
      }
    });

    return () => {
      unsubscribe();
      stop();
      field = undefined;
    };
  }

  return {
    get: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
    setCheck: (next: CheckValue<Value, Result>) => {
      check = next;
    },
    watch,
    run,
  };
}
