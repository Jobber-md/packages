import type { ChangeDetails, ChangeSource } from '@ui-sdk/core';
import { formatDateRange } from '@ui-sdk/core/date';

/**
 * When a range chosen in the popup becomes the picker's value: on the calendar's second
 * click (`select`), or once Apply is pressed (`apply`), the popup holding a draft till then.
 */
export type DateRangeCommit = 'select' | 'apply';

/**
 * Whether a change of ui-sdk's value is only the draft, in a picker that commits on Apply: a
 * day or a preset pressed in the open popup is, and waits for Apply. The rest is the value at
 * once: a date typed in the fields beside the popup, Clear (the filter removed), a form's
 * reset, the browser's restore, a controller's call.
 */
export function changeIsDraft(reason: string, open: boolean): boolean {
  return open && (reason === 'item-press' || reason === 'preset-press');
}

/**
 * The details of a change a press of ours makes (Apply, or a preset pressed while the
 * calendar picks one end), in the shape ui-sdk gives its own: the press, how it was made, and
 * `cancel()`, which keeps things as they were.
 */
export function pressDetails<Reason extends string>(
  reason: Reason,
  event: MouseEvent,
): ChangeDetails<Reason> {
  let canceled = false;

  return {
    reason,
    event,
    source: sourceOf(event),
    cancel: () => {
      canceled = true;
    },
    get canceled() {
      return canceled;
    },
  } as ChangeDetails<Reason>;
}

/* How a click was made: a pointer's type, else a key (a click with no pointer behind it). */
function sourceOf(event: MouseEvent): ChangeSource {
  const pointer = 'pointerType' in event ? (event as PointerEvent).pointerType : '';

  if (pointer === 'mouse' || pointer === 'touch' || pointer === 'pen') {
    return pointer;
  }

  return event.detail === 0 ? 'keyboard' : 'mouse';
}

/**
 * A range as the button shows it, short and in the locale's own way of writing one: `16 – 20
 * Nov 2026` in British English, `Nov 30 – Dec 2, 2026` in American, one day for one day.
 */
export function formatShortRange(start: string, end: string, locale: string): string {
  return formatDateRange(start, end, locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Which ends a range has, and which the calendar picks: both (`between`), from a day on with
 * no end (`from`), or up to a day with no start (`until`).
 */
export type DateRangeBound = 'between' | 'from' | 'until';

/** A range's ends as the picker holds them, either of which may be open. */
export interface DateRangeEnds {
  start: string | null;
  end: string | null;
}

/** The bound a value has: `from` or `until` with an end open, `between` otherwise. */
export function boundOf(value: DateRangeEnds | null): DateRangeBound {
  if (value?.start && !value.end) {
    return 'from';
  }

  if (value?.end && !value.start) {
    return 'until';
  }

  return 'between';
}

/**
 * A value as ui-sdk's DatePicker holds it for a bound: `[start, end]` in range mode for
 * `between`, one day in single mode for the others (the start, or the end).
 */
export function toHeadlessValue(
  value: DateRangeEnds | null,
  bound: DateRangeBound,
): [string, string] | string | null {
  if (bound === 'from') {
    return value?.start ?? null;
  }

  if (bound === 'until') {
    return value?.end ?? null;
  }

  return value?.start && value.end ? [value.start, value.end] : null;
}

/** ui-sdk's value back as ends, for the bound it was picked in. */
export function fromHeadlessValue(next: unknown, bound: DateRangeBound): DateRangeEnds | null {
  if (Array.isArray(next)) {
    return { start: String(next[0]), end: String(next[1]) };
  }

  if (typeof next !== 'string' || next === '') {
    return null;
  }

  return bound === 'until' ? { start: null, end: next } : { start: next, end: null };
}

/**
 * What stays of a value when the calendar turns to another bound: `from` keeps its start
 * (or its end, as the day it starts on), `until` its end (or its start), `between` a whole
 * range only.
 */
export function valueForBound(
  value: DateRangeEnds | null,
  bound: DateRangeBound,
): DateRangeEnds | null {
  if (bound === 'between') {
    return value?.start && value.end ? value : null;
  }

  const day = bound === 'from' ? (value?.start ?? value?.end) : (value?.end ?? value?.start);

  if (!day) {
    return null;
  }

  return bound === 'from' ? { start: day, end: null } : { start: null, end: day };
}

/** One string per value, to tell two apart: `2026-11-01/` is from that day on. */
export function endsKey(value: DateRangeEnds | null): string {
  return value ? `${value.start ?? ''}/${value.end ?? ''}` : '';
}
