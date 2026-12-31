/** The current page of a two-part menu, for the parts that show it. */
export interface CurrentPage {
  get: () => string | null;
  set: (page: string | null) => void;
  subscribe: (listener: () => void) => () => void;
}

/**
 * The current page in a store of its own: it changes on every navigation, and a context's value may
 * not, or the boundaries still streaming below would be thrown away.
 */
export function createCurrentPage(initial: string | null): CurrentPage {
  const listeners = new Set<() => void>();
  let current = initial;

  return {
    get: () => current,
    set(page) {
      if (page === current) {
        return;
      }

      current = page;

      for (const listener of listeners) {
        listener();
      }
    },
    subscribe(listener) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };
}
