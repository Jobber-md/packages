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
 * The details of the change Apply makes, in the shape ui-sdk gives its own: the press, how it
 * was made, and `cancel()`, which keeps the draft in the open popup.
 */
export function applyDetails(event: MouseEvent): ChangeDetails<'apply-press'> {
  let canceled = false;

  return {
    reason: 'apply-press',
    event,
    source: sourceOf(event),
    cancel: () => {
      canceled = true;
    },
    get canceled() {
      return canceled;
    },
  };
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
