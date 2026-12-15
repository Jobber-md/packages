/*
 * ui-sdk keeps what a press threw, or what its promise rejected with, in the part's
 * `state.error`. In development it only warns (`note`, a `console.warn`: no
 * `unhandledrejection`, no Next.js overlay); in a production build `note` is a stub, so it
 * tells no one at all (0.1.0-beta.18, `runAction` in `@ui-sdk/core`). Before, such an error
 * was uncaught like any other. This reports it the same way (`reportError`: the console, the
 * window's `error` event, the overlay) and throws it on, so the part still ends its pending
 * state and keeps the error in its state.
 *
 * MenuItem wraps its `onSelect` in it, AlertDialog its action (Button, without ui-sdk, reports
 * a rejected press itself and needs only `isPromiseLike`). Handlers still
 * show their own failures (a toast from the action's result); this is for what they didn't
 * expect.
 */

export function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as PromiseLike<unknown>).then === 'function'
  );
}

export function reportingFailures<Args extends unknown[]>(
  press: (...args: Args) => unknown,
): (...args: Args) => unknown {
  return (...args) => {
    let result: unknown;

    try {
      result = press(...args);
    } catch (error) {
      reportError(error);

      throw error;
    }

    if (!isPromiseLike(result)) {
      return result;
    }

    return Promise.resolve(result).catch((error: unknown) => {
      reportError(error);

      throw error;
    });
  };
}
