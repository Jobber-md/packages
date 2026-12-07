/*
 * ui-sdk's Button is pending only while the promise its own press returned runs: the state is
 * the press's, with no option to set it (0.1.0-beta.24, `button` in `@ui-sdk/core`). A form's
 * submit button, or one whose work is a mutation started elsewhere, has no such promise. This
 * holds the button in the same state from outside, with a `loading` prop:
 *
 * - the attributes ui-sdk sets while pending: `aria-busy`, `data-pending`, and `aria-disabled`
 *   unless the button is disabled anyway;
 * - presses do nothing (the click's default is prevented, so a submit button doesn't submit
 *   and a link doesn't navigate), so no press of its own starts meanwhile;
 * - `state.pending` is true for what reads the state (children, className, style, render);
 * - after a second, screen readers hear `pendingAnnouncement`.
 *
 * The wait is one: it runs while `loading` is true or the press's own promise runs, whichever
 * ends later, and it is announced once, a second after it began. For that the announcement is
 * all made here, and ui-sdk's own is silenced, else a press whose handler also sets `loading`
 * would be announced twice, and a wait that outlasts the press not at all.
 *
 * It goes once ui-sdk's Button takes a controlled `pending` of its own.
 */
import { announce } from '@ui-sdk/core';
import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';

import { isPromiseLike } from '#/sdk/reporting-failures.js';

/** ui-sdk's own default and delay (`announcePending`, 0.1.0-beta.24). */
const DEFAULT_PENDING_ANNOUNCEMENT = 'Loading';

const PENDING_ANNOUNCE_DELAY = 1000;

type PendingState = { pending: boolean };

type Press<Details> = (event: MouseEvent<HTMLElement>, details: Details) => unknown;

export function useHeldPending<Details>({
  loading,
  disabled,
  onClick,
  pendingAnnouncement,
}: {
  loading: boolean;
  disabled: boolean | undefined;
  onClick: Press<Details> | undefined;
  pendingAnnouncement: string | undefined;
}) {
  // Whether the promise the last press returned still runs: ui-sdk keeps its own, which no
  // one outside the part reads, so the wait is known here too.
  const [pressing, setPressing] = useState(false);
  const waiting = loading || pressing;

  useEffect(() => {
    if (!waiting) {
      return;
    }

    const timer = setTimeout(
      () => announce(pendingAnnouncement ?? DEFAULT_PENDING_ANNOUNCEMENT),
      PENDING_ANNOUNCE_DELAY,
    );

    return () => clearTimeout(timer);
  }, [waiting, pendingAnnouncement]);

  const press: Press<Details> = (event, details) => {
    if (loading) {
      event.preventDefault();

      return undefined;
    }

    const result = onClick?.(event, details);

    if (isPromiseLike(result)) {
      const settle = () => setPressing(false);

      setPressing(true);
      result.then(settle, settle);
    }

    return result;
  };

  return {
    onClick: press,
    // ui-sdk's announcement is silenced: the one above covers its press too.
    pendingAnnouncement: '',
    attributes: loading
      ? {
          'aria-busy': 'true' as const,
          'data-pending': '',
          ...(!disabled && { 'aria-disabled': 'true' as const }),
        }
      : {},
    /** The part's state as what reads it sees it: pending while `loading` too. */
    held: <State extends PendingState>(state: State): State =>
      loading && !state.pending ? { ...state, pending: true } : state,
  };
}
