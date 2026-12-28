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
  /**
   * The box shows the value's time with a part empty, emptied over it or not typed yet as its
   * day was chosen: the value holds a time, and the time's input is given none, since over a
   * whole time it shows no empty part.
   */
  emptied: boolean;
  /**
   * How many of the time's parts were empty when the focus left it, or at Enter in it. It is
   * refused for them only while the box shows no whole time.
   */
  leftEmpty: 'none' | 'some' | 'all';
  /**
   * The key of ui-sdk's time input, a new one after each Clear and each `null` the app sets: it
   * holds a half-typed time itself, which no value it is given takes away.
   */
  inputKey: number;
}

/** `'2026-11-01T09:30'` → `'2026-11-01'`. */
export function dayOf(value: string): string {
  return value.slice(0, 10);
}

/** `'2026-11-01T09:30'` → `'09:30'`. */
export function timeOf(value: string): string {
  return value.slice(11, 16);
}

/** How many of a time input's parts are empty, and how many it has. */
function countParts(root: Element): [empty: number, parts: number] {
  // Without ui-sdk's hidden input, which holds the whole time and is no part of it.
  const parts = [...root.querySelectorAll('input')].filter((input) => input.type !== 'hidden');

  return [parts.filter((part) => part.value === '').length, parts.length];
}

function createApi(context: PrimitiveContext<DateTimePickerOptions, DateTimePickerState, string>) {
  const { store } = context;
  const change = createChange(context);

  /** The time a day gets: the value's, else the one typed before any day. */
  const kept = (state: DateTimePickerState) =>
    state.value ? timeOf(state.value) : state.typedTime;

  /** The time the box shows: none while a part of it is empty. */
  const time = (state = store.get()) => (state.emptied ? null : kept(state));

  const empty = () => {
    store.set({
      typedTime: null,
      emptied: false,
      leftEmpty: 'none',
      inputKey: store.get().inputKey + 1,
    });
  };

  // The value the app gave last, and the one the picker asked it for: a new one it didn't ask
  // for is the app's own (a form's reset), and what was typed over the old one goes.
  let given = context.options().value;
  let asked: string | null | undefined;

  const ask = (next: string | null, { reason, event }: ChangeDetails<DateTimeChangeReason>) => {
    asked = next;
    change('value', next, { reason, event });
  };

  context.onOptions(({ value }) => {
    if (value === undefined || value === given) {
      return;
    }

    given = value;

    if (value === asked) {
      return;
    }

    asked = undefined;

    if (value === null) {
      empty();
    } else {
      store.set({ typedTime: null, emptied: false });
    }
  });

  /**
   * The time was left, or Enter pressed in it, with a part empty: with one of them, or with
   * all while there is a day.
   */
  const incomplete = (state: DateTimePickerState) =>
    time(state) === null &&
    (state.leftEmpty === 'some' || (state.leftEmpty === 'all' && state.value !== null));

  return {
    time,
    incomplete,
    disabled: () => context.options().disabled ?? false,
    readOnly: () => context.options().readOnly ?? false,
    locale: () => context.options().locale,
    /**
     * ui-sdk's date picker chose a day: it keeps the time already set. A time with a part empty
     * stays as the box shows it, refused until it is whole: Enter in the day's field sends the
     * form at once, and a time brought by the day would go with it unseen.
     */
    dayChanged(day: unknown, details: ChangeDetails<DatePickerValueChangeReason>) {
      const state = store.get();

      if (typeof day === 'string') {
        store.set({ emptied: state.emptied || incomplete(state) });
        ask(`${day}T${kept(state) ?? context.options().defaultTime ?? '00:00'}`, details);

        return;
      }

      // A time with a part empty waits for no day: the next one gets no time the box didn't show.
      if (state.emptied) {
        store.set({ emptied: false, typedTime: null });
      }

      ask(null, details);
    },
    /**
     * The time typed or stepped: kept for a day yet to come, and set on the day there is.
     * `null` once a part of it is emptied: the value keeps its time until there is a whole one.
     */
    timeChanged(next: string | null, details: ChangeDetails<TimeInputValueChangeReason>) {
      const { value } = store.get();

      if (next === null) {
        store.set({ leftEmpty: 'none', ...(value ? { emptied: true } : { typedTime: null }) });

        return;
      }

      store.set({ typedTime: next, emptied: false, leftEmpty: 'none' });

      if (value) {
        ask(`${dayOf(value)}T${next}`, details);
      }
    },
    /**
     * Clear was pressed: the time goes with the day. Without a day the value stays `null`, so
     * `dayChanged` hears nothing of it.
     */
    cleared: empty,
    /** The focus left the time, or Enter was pressed in it, with `empty` of its `parts` empty. */
    left(empty: number, parts: number) {
      store.set({ leftEmpty: empty === 0 ? 'none' : empty < parts ? 'some' : 'all' });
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
    emptied: false,
    leftEmpty: 'none',
    inputKey: 0,
  }),
  sync: (options: DateTimePickerOptions) =>
    options.value === undefined ? {} : { value: options.value },
  api: createApi,
  slots: (slot) => ({
    root: slot<object, { value: string | null; day: string | null; timeIncomplete: boolean }>({
      state: (state, { api }) => ({
        value: state.value,
        day: state.value ? dayOf(state.value) : null,
        timeIncomplete: api.incomplete(state),
      }),
    }),
    // A React part sets the time through ui-sdk's time input, which reports it in React.
    time: slot<
      object,
      {
        time: string | null;
        setTime: (next: string | null, details: ChangeDetails<TimeInputValueChangeReason>) => void;
        disabled: boolean;
        readOnly: boolean;
        locale: string | undefined;
        inputKey: number;
      }
    >({
      state: (state, { api }) => ({
        time: api.time(state),
        setTime: (next, details) => api.timeChanged(next, details),
        disabled: api.disabled(),
        readOnly: api.readOnly(),
        locale: api.locale(),
        inputKey: state.inputKey,
      }),
      on: {
        // Enter sends the form with the focus still in the time, so it is read before that, as
        // the day's field reads its text: a refused one sends nothing.
        keydown: (event, { api, store }) => {
          const root = (event.target as HTMLElement).closest("[data-slot='time-input']");

          if (event.key !== 'Enter' || !root) {
            return;
          }

          api.left(...countParts(root));

          if (api.incomplete(store.get())) {
            event.preventDefault();
          }
        },
        // Not `blur`, which doesn't bubble from the parts and which ui-sdk gives React no handler for.
        focusout: (event, { api }) => {
          const root = (event.target as HTMLElement).closest("[data-slot='time-input']");

          if (!root || root.contains(event.relatedTarget as Node | null)) {
            return;
          }

          api.left(...countParts(root));
        },
      },
    }),
  }),
});
