import { createChange, definePrimitive } from '@ui-sdk/core';
import type { ChangeDetails, PrimitiveContext } from '@ui-sdk/core';
import type { DatePickerValueChangeReason } from '@ui-sdk/core/date-picker';
import type { TimeInputValueChangeReason } from '@ui-sdk/core/time-input';

/** Why the moment changed: the day, as a date picker says it, or the time typed or stepped. */
export type DateTimeChangeReason = DatePickerValueChangeReason | TimeInputValueChangeReason;

export interface DateTimePickerOptions {
  /** The moment, `'2026-11-01T09:30'`; `undefined` while the picker keeps its own. */
  value?: string | null | undefined;
  defaultValue?: string | null | undefined;
  onValueChange?:
    | ((value: string | null, details: ChangeDetails<DateTimeChangeReason>) => void)
    | undefined;
  /** The time a newly chosen day gets while none is set, `'09:00'`. */
  defaultTime?: string | undefined;
  /** The `Intl` locale of the time's clock. */
  locale?: string | undefined;
  /** The day's state is the time's too: a disabled or read-only picker leaves neither editable. */
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
}

interface DateTimePickerState {
  value: string | null;
  /** The time typed while there is no day yet, which the day gets once chosen. */
  typedTime: string | null;
  /** Whether the time has a part left empty after the focus left it. */
  timeIncomplete: boolean;
}

/** `'2026-11-01T09:30'` → `'2026-11-01'`. */
export function dayOf(value: string): string {
  return value.slice(0, 10);
}

/** `'2026-11-01T09:30'` → `'09:30'`. */
export function timeOf(value: string): string {
  return value.slice(11, 16);
}

function createApi(context: PrimitiveContext<DateTimePickerOptions, DateTimePickerState, string>) {
  const { store } = context;
  const change = createChange(context);

  const time = (state = store.get()) => (state.value ? timeOf(state.value) : state.typedTime);

  return {
    time,
    disabled: () => context.options().disabled ?? false,
    readOnly: () => context.options().readOnly ?? false,
    locale: () => context.options().locale,
    /** ui-sdk's date picker chose a day: it keeps the time already set; Clear empties both. */
    dayChanged(day: unknown, details: ChangeDetails<DatePickerValueChangeReason>) {
      const next =
        typeof day === 'string'
          ? `${day}T${time() ?? context.options().defaultTime ?? '00:00'}`
          : null;

      change('value', next, { reason: details.reason, event: details.event });
    },
    /** The time typed or stepped: kept for a day yet to come, and set on the day there is. */
    timeChanged(next: string, details: ChangeDetails<TimeInputValueChangeReason>) {
      const { value } = store.get();

      store.set({ typedTime: next, timeIncomplete: false });

      if (value) {
        change('value', `${dayOf(value)}T${next}`, {
          reason: details.reason,
          event: details.event,
        });
      }
    },
    /**
     * The focus left the time with `empty` of its `parts` empty: refused with one of the two,
     * or both while there is a day to keep a time for.
     */
    left(empty: number, parts: number) {
      store.set({
        timeIncomplete: empty > 0 && (empty < parts || store.get().value !== null),
      });
    },
  };
}

/**
 * A day and a time as one moment, without React: the day is a date picker's
 * (`datePickerField` over ui-sdk's), the time a time input's beside it. A time set before
 * the day waits for it, a day keeps the time already set, and a time left with a part empty
 * is refused, which the date picker says as its own refusal.
 */
export const dateTimePicker = definePrimitive({
  name: 'date-time-picker',
  options: {
    value: 'value',
    defaultValue: 'value',
    onValueChange: 'callback',
    defaultTime: 'string',
    locale: 'string',
    disabled: 'boolean',
    readOnly: 'boolean',
  },
  controlled: ['value'],
  state: (options: DateTimePickerOptions): DateTimePickerState => ({
    value: options.value ?? options.defaultValue ?? null,
    typedTime: null,
    timeIncomplete: false,
  }),
  sync: (options: DateTimePickerOptions) =>
    options.value === undefined ? {} : { value: options.value },
  api: createApi,
  slots: (slot) => ({
    root: slot<object, { value: string | null; day: string | null; timeIncomplete: boolean }>({
      state: (state) => ({
        value: state.value,
        day: state.value ? dayOf(state.value) : null,
        timeIncomplete: state.timeIncomplete,
      }),
    }),
    // A React part sets the time through ui-sdk's time input, which reports it in React.
    time: slot<
      object,
      {
        time: string | null;
        setTime: (next: string, details: ChangeDetails<TimeInputValueChangeReason>) => void;
        disabled: boolean;
        readOnly: boolean;
        locale: string | undefined;
      }
    >({
      state: (state, { api }) => ({
        time: api.time(state),
        setTime: (next, details) => api.timeChanged(next, details),
        disabled: api.disabled(),
        readOnly: api.readOnly(),
        locale: api.locale(),
      }),
      on: {
        blur: (event, { api }) => {
          const root = (event.target as HTMLElement).closest("[data-slot='time-input']");
          const next = event.relatedTarget;

          if (!root || (next instanceof Node && root.contains(next))) {
            return;
          }

          const parts = [...root.querySelectorAll('input')];

          api.left(parts.filter((part) => part.value === '').length, parts.length);
        },
      },
    }),
  }),
});
