import { createChange, definePrimitive } from '@ui-sdk/core';
import type { ChangeDetails, PrimitiveContext } from '@ui-sdk/core';
import { formatDate } from '@ui-sdk/core/date';
import type { DatePickerController, DatePickerValueChangeReason } from '@ui-sdk/core/date-picker';

import {
  boundOf,
  changeIsDraft,
  endsKey,
  formatShortRange,
  fromHeadlessValue,
  toHeadlessValue,
  valueForBound,
} from './date-range-picker-value.js';
import type { DateRangeBound, DateRangeCommit, DateRangeEnds } from './date-range-picker-value.js';

/** Why a range changed: as ui-sdk's date picker says it, or Apply pressed. */
export type DateRangeChangeReason = DatePickerValueChangeReason | 'apply-press';

/** A range with an open end as text, from its one day as the locale writes it (`16 Nov 2026`). */
export type OpenRangeText = (bound: 'from' | 'until', date: string) => string;

const englishOpenRangeText: OpenRangeText = (bound, date) =>
  bound === 'from' ? `From ${date}` : `Until ${date}`;

const englishChooseText = (dates: string | null) =>
  dates === null ? 'Choose dates' : `Choose dates, ${dates}`;

export interface DateRangePickerOptions {
  /** The range; `undefined` while the picker keeps its own. */
  value?: DateRangeEnds | null | undefined;
  defaultValue?: DateRangeEnds | null | undefined;
  onValueChange?:
    | ((value: DateRangeEnds | null, details: ChangeDetails<DateRangeChangeReason>) => void)
    | undefined;
  commit?: DateRangeCommit | undefined;
  openEnd?: boolean | undefined;
  /** Named periods, which the button names a range by. */
  presets?: readonly { label: string; value: DateRangeEnds }[] | undefined;
  openRangeText?: OpenRangeText | undefined;
  /** The button's name for a screen reader, from the text it shows. */
  chooseText?: ((dates: string | null) => string) | undefined;
  /** The `Intl` locale the range is written in. */
  locale?: string | undefined;
  /** ui-sdk's date picker's controller: Apply, Cancel and a preset close the popup through it. */
  picker?: DatePickerController | undefined;
}

interface DateRangePickerState {
  /** The range as the picker holds it, when it holds it (a draft, an open end). */
  value: DateRangeEnds | null;
  /** The range the open popup holds with `commit="apply"`; `undefined` while it shows the value. */
  draft: DateRangeEnds | null | undefined;
  /** The bound the switch was turned to in the open popup; else the shown value's. */
  chosenBound: DateRangeBound | undefined;
}

function createApi(
  context: PrimitiveContext<DateRangePickerOptions, DateRangePickerState, string>,
) {
  const { store } = context;
  const change = createChange(context);
  const options = () => context.options();
  const drafting = () => options().commit === 'apply';
  // A draft, or an end left open, which ui-sdk's range can't hold: ui-sdk is then given what
  // to show, and the value is kept here.
  const managed = () => drafting() || options().openEnd === true;

  const shown = (state = store.get()) => (state.draft === undefined ? state.value : state.draft);

  const bound = (state = store.get()): DateRangeBound =>
    options().openEnd ? (state.chosenBound ?? boundOf(shown(state))) : 'between';

  // A change that is the value at once: kept here unless the app cancels it.
  const take = (
    next: DateRangeEnds | null,
    details: { reason: DateRangeChangeReason; event?: Event | undefined },
  ) => {
    const taken = change('value', next, details);

    if (taken) {
      store.set({ draft: undefined });
    }

    return taken;
  };

  const close = (reason: 'close-press' | 'preset-press', event?: Event) =>
    options().picker?.setOpen(false, { reason, ...(event && { event }) });

  // Ends as text: a whole range as `whole` writes it, an open one by `openRangeText`.
  const text = (value: DateRangeEnds | null, whole: (start: string, end: string) => string) => {
    const { locale = 'en', openRangeText = englishOpenRangeText } = options();
    const day = (date: string) => formatDate(date, locale, { dateStyle: 'medium' });

    if (value?.start && value.end) {
      return whole(value.start, value.end);
    }

    if (value?.start) {
      return openRangeText('from', day(value.start));
    }

    if (value?.end) {
      return openRangeText('until', day(value.end));
    }

    return null;
  };

  return {
    shown,
    bound,
    managed,
    /** The range the popup holds as text (`3 Nov – 9 Nov 2026`, `From 3 Nov 2026`), or `null`. */
    draftText: (state = store.get()) =>
      text(shown(state), (start, end) => {
        const day = (date: string) =>
          formatDate(date, options().locale ?? 'en', { dateStyle: 'medium' });

        return start === end ? day(start) : `${day(start)} – ${day(end)}`;
      }),
    /** The value as the button writes it: the preset it equals, else short (`16 – 20 Nov 2026`). */
    buttonText: (state = store.get()) => {
      const { value } = state;
      const preset = options().presets?.find(
        (item) => item.value.start === value?.start && item.value.end === value?.end,
      );

      return (
        preset?.label ??
        text(value, (start, end) => formatShortRange(start, end, options().locale ?? 'en'))
      );
    },
    chooseName: (dates: string | null) => (options().chooseText ?? englishChooseText)(dates),
    /** ui-sdk's date picker changed its value: the draft, the value kept here, or the app's alone. */
    changed(next: unknown, details: ChangeDetails<DatePickerValueChangeReason>) {
      const ends = fromHeadlessValue(next, bound());

      if (!managed()) {
        options().onValueChange?.(ends, details);

        if (!details.canceled && options().value === undefined) {
          store.set({ value: ends });
        }

        return;
      }

      if (drafting() && changeIsDraft(details.reason, options().picker?.isOpen() ?? false)) {
        store.set({ draft: ends });

        return;
      }

      take(ends, details);
    },
    /** Each opening starts from the value; each closing drops the draft and the switch's bound. */
    opened() {
      store.set({ draft: undefined, chosenBound: undefined });
    },
    /** Makes the draft the value, once, and closes; the app's `cancel()` keeps the popup open. */
    apply(event?: Event) {
      const { draft, value } = store.get();

      if (draft !== undefined && endsKey(draft) !== endsKey(value)) {
        if (!take(draft, { reason: 'apply-press', event })) {
          return;
        }
      }

      close('close-press', event);
    },
    cancel: (event?: Event) => close('close-press', event),
    /** The draft keeps the day it can; with the second click committing, the value stays. */
    chooseBound(next: DateRangeBound) {
      const draft = drafting() ? { draft: valueForBound(shown(), next) } : {};

      store.set({ chosenBound: next, ...draft });
    },
    /**
     * A preset pressed while the calendar picks one end, which ui-sdk's single mode can't take
     * as a range: the calendar turns back to both ends, and the range is the draft or the value.
     */
    pickPreset(preset: DateRangeEnds, event?: Event) {
      store.set({ chosenBound: undefined });

      if (preset.start) {
        options().picker?.setMonth(preset.start.slice(0, 7), { reason: 'imperative' });
      }

      if (drafting()) {
        store.set({ draft: preset });

        return;
      }

      if (take(preset, { reason: 'preset-press', event })) {
        close('preset-press', event);
      }
    },
  };
}

/**
 * A range of days on ui-sdk's date picker, without React: what its range mode can't hold.
 * With `commit="apply"` the popup holds a draft that Apply makes the value; with `openEnd` a
 * range may leave an end open, picked in single mode under a switch of bounds. Its parts (the
 * button, the draft, the switch, a preset, Apply, Cancel) find the instance from where they
 * stand; the box, the fields and the popup are the date picker's own (`datePickerField`).
 */
export const dateRangePicker = definePrimitive({
  name: 'date-range-picker',
  options: {
    value: 'value',
    defaultValue: 'value',
    onValueChange: 'callback',
    commit: 'string',
    openEnd: 'boolean',
    presets: 'list',
    openRangeText: 'value',
    chooseText: 'value',
    locale: 'string',
    picker: 'value',
  },
  controlled: ['value'],
  state: (options: DateRangePickerOptions): DateRangePickerState => ({
    value: options.value ?? options.defaultValue ?? null,
    draft: undefined,
    chosenBound: undefined,
  }),
  sync: (options: DateRangePickerOptions) =>
    options.value === undefined ? {} : { value: options.value },
  api: createApi,
  slots: (slot) => ({
    root: slot<
      object,
      { bound: DateRangeBound; headlessValue: ReturnType<typeof toHeadlessValue> }
    >({
      state: (state, { api }) => ({
        bound: api.bound(state),
        headlessValue: toHeadlessValue(api.shown(state), api.bound(state)),
      }),
    }),
    // ui-sdk's trigger, as one button that shows the value, never the draft.
    button: slot<object, { text: string | null }>({
      attrs: (state, { api }) => {
        const text = api.buttonText(state);

        return {
          'data-placeholder': text === null ? '' : undefined,
          // Its name holds the text it shows (a preset's name, "From 16 Nov 2026"), which
          // ui-sdk's own name for the trigger, the dates in full, wouldn't.
          'aria-label': api.chooseName(text),
        };
      },
      state: (state, { api }) => ({ text: api.buttonText(state) }),
    }),
    draft: slot<object, { text: string | null }>({
      attrs: () => ({ 'aria-live': 'polite', 'aria-atomic': 'true' }),
      state: (state, { api }) => ({ text: api.draftText(state) }),
    }),
    // A React part sets the bound through the switch it renders, which reports it in React.
    bounds: slot<object, { bound: DateRangeBound; choose: (bound: DateRangeBound) => void }>({
      state: (state, { api }) => ({
        bound: api.bound(state),
        choose: (next) => api.chooseBound(next),
      }),
    }),
    // While the calendar picks one end, ui-sdk's single mode can't take a range and turns its
    // preset off: the part renders a plain button then, and the press is the picker's own,
    // which turns the calendar back to both ends.
    // The value is the period as an ISO interval, `2026-11-16/2026-11-20`: ui-sdk tells a
    // slot's parts apart by its value as a string, which an object's isn't.
    preset: slot<{ value: string }, { between: boolean }>({
      props: { value: 'value' },
      state: (state, { api }) => ({ between: api.bound(state) === 'between' }),
      on: {
        click: (event, { api, props }) => {
          if (api.bound() !== 'between') {
            event.preventDefault();
            const [start = null, end = null] = props.value.split('/');

            api.pickPreset({ start, end }, event);
          }
        },
      },
    }),
    apply: slot({
      on: {
        click: (event, { api }) => api.apply(event),
      },
    }),
    cancel: slot({
      on: {
        click: (event, { api }) => api.cancel(event),
      },
    }),
  }),
});
