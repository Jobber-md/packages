/*
 * A value the parts of one component share once the page is interactive (the open items of an
 * Accordion, the selected tab), read through `useSyncExternalStore`: a context would hold a value
 * that changes after hydration, which the kit's parts never do (AGENTS.md), and each part
 * re-renders only when what it reads changes.
 */
import { useSyncExternalStore } from 'react';

export interface Store<Value> {
  get: () => Value;
  set: (value: Value) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createStore<Value>(initial: Value): Store<Value> {
  let value = initial;
  const listeners = new Set<() => void>();

  return {
    get: () => value,
    set: (next) => {
      if (Object.is(next, value)) {
        return;
      }

      value = next;

      for (const listener of listeners) {
        listener();
      }
    },
    subscribe: (listener) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
  };
}

/** What a part reads from the store: `select` returns a primitive, or the same object, for the same value. */
export function useStore<Value, Selected>(
  store: Store<Value>,
  select: (value: Value) => Selected,
): Selected {
  const read = () => select(store.get());

  return useSyncExternalStore(store.subscribe, read, read);
}

/**
 * What a change's callback gets after the new value: why, the event behind it, and `cancel()`,
 * which keeps the value as it was.
 */
export interface ChangeDetails<Reason extends string> {
  reason: Reason;
  event: Event | undefined;
  cancel(): void;
  readonly isCanceled: boolean;
}

export function createChange<Reason extends string>(
  reason: Reason,
  event: Event | undefined,
): ChangeDetails<Reason> {
  let canceled = false;

  return {
    reason,
    event,
    cancel() {
      canceled = true;
    },
    get isCanceled() {
      return canceled;
    },
  };
}
