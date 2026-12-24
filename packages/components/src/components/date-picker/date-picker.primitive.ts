import { definePrimitive } from '@ui-sdk/core';
import type { PrimitiveContext } from '@ui-sdk/core';
import { datePattern, formatDate, parseDate, todayDate } from '@ui-sdk/core/date';

/** Why a date picker didn't take what was typed. */
export type DateFieldError =
  | 'incomplete'
  | 'invalid'
  | 'before-min'
  | 'after-max'
  | 'unavailable'
  | 'order'
  | 'time-incomplete';

/**
 * Why a picker refused what was typed, under the field and to a screen reader: `example` is
 * a date in the format to type (`31.12.2026`), `min` and `max` the bounds in it;
 * `time-incomplete` is a DateTimePicker's time with a part left empty.
 */
export type DateErrorText = (
  error: DateFieldError,
  details: { example: string; min: string; max: string },
) => string;

/** The start's field (0) or a range's end's (1). */
export type DateFieldEnd = 0 | 1;

type Refusals = readonly [DateFieldError | null, DateFieldError | null];

/** The picker's own words for a refusal, in English. */
const englishErrorText: DateErrorText = (error, { example, min, max }) => {
  switch (error) {
    case 'incomplete':
      return `Type the whole date, for example ${example}.`;
    case 'invalid':
      return `There's no such date. Type it like ${example}.`;
    case 'before-min':
      return `Choose ${min} or later.`;
    case 'after-max':
      return `Choose ${max} or earlier.`;
    case 'unavailable':
      return "This date can't be chosen.";
    case 'order':
      return "The end can't come before the start.";
    case 'time-incomplete':
      return 'Type the whole time, for example 09:30.';
  }
};

const englishExampleText = (example: string) => `For example ${example}`;

/** ui-sdk's value: a day, a range's two ends, or none. */
type DatePickerFieldValue = string | readonly [string, string] | null;

export interface DatePickerFieldOptions {
  /** The `Intl` locale the dates are typed and read in (`en-GB`, `de`). */
  locale?: string | undefined;
  /** A day, or a range's two ends: what ui-sdk refuses beyond the check is named by it. */
  mode?: 'single' | 'range' | undefined;
  min?: string | undefined;
  max?: string | undefined;
  /** Today, `'2026-11-19'`: what a two-digit year is read around; the clock's by default. */
  today?: string | undefined;
  timeZone?: string | undefined;
  disabled?: boolean | undefined;
  /** How many months the popup's calendar shows. */
  months?: number | undefined;
  /** A refusal of a part beside the dates, shown when they have none: a DateTimePicker's time. */
  error?: DateFieldError | null | undefined;
  errorText?: DateErrorText | undefined;
  exampleText?: ((example: string) => string) | undefined;
  chooseText?: ((dates: string | null) => string) | undefined;
  /** ui-sdk's value as the picker starts, which the server renders the calendar button's name by. */
  initialValue?: DatePickerFieldValue | undefined;
  onErrorChange?: ((message: string | null) => void) | undefined;
  /** Clear was pressed, whether or not there was a day to clear: a DateTimePicker empties its time. */
  onClear?: (() => void) | undefined;
  /** ui-sdk's date picker's controller, which Clear closes the popup through. */
  picker?: { setOpen: (open: boolean) => boolean } | undefined;
}

interface DatePickerFieldState {
  /** What the check refused in each field. */
  refused: Refusals;
  /** ui-sdk's value as a key: the refusals belong to the value they were typed over. */
  value: string;
  /** ui-sdk refuses what the check let through: a range's end before its start, an unavailable day. */
  headlessInvalid: boolean;
  error: DateFieldError | null;
  disabled: boolean;
  months: number;
}

const NO_REFUSALS: Refusals = [null, null];

const valueKey = (value: unknown) => JSON.stringify(value ?? null);

function initialState(options: DatePickerFieldOptions): DatePickerFieldState {
  return {
    refused: NO_REFUSALS,
    value: valueKey(options.initialValue),
    headlessInvalid: false,
    error: options.error ?? null,
    disabled: options.disabled ?? false,
    months: options.months ?? 1,
  };
}

function createApi(
  context: PrimitiveContext<DatePickerFieldOptions, DatePickerFieldState, string>,
) {
  const { store } = context;
  let pattern: { language: string; format: ReturnType<typeof datePattern> } | undefined;

  const language = () => context.options().locale ?? 'en';

  // The format is read once per language: every part's render asks for it.
  const format = () => {
    if (pattern?.language !== language()) {
      pattern = { language: language(), format: datePattern(language()) };
    }

    return pattern.format;
  };

  const error = (state: DatePickerFieldState): DateFieldError | null => {
    const sdk = state.headlessInvalid
      ? context.options().mode === 'range'
        ? 'order'
        : 'unavailable'
      : null;

    return state.refused[0] ?? state.refused[1] ?? sdk ?? state.error;
  };

  const message = (state: DatePickerFieldState): string | null => {
    const reason = error(state);
    const { min, max, errorText = englishErrorText } = context.options();

    return reason
      ? errorText(reason, {
          example: format().example,
          min: min ? shortDate(min, language()) : '',
          max: max ? shortDate(max, language()) : '',
        })
      : null;
  };

  // The app hears of each new reason once, as it appears and as it goes.
  let reported: string | null = null;

  const report = () => {
    const next = message(store.get());

    if (next !== reported) {
      reported = next;
      context.options().onErrorChange?.(next);
    }
  };

  context.onDestroy(store.subscribe(report));
  context.onOptions(report);

  /*
   * Reads what was typed in a field on Enter or blur: false when it can't be taken, and why
   * is shown. In a handler only: today is read from the clock.
   */
  const check = (end: DateFieldEnd, text: string) => {
    const { min, max, today, timeZone } = context.options();
    const reading = readDateText(text, {
      language: language(),
      min,
      max,
      today: today ?? todayDate(timeZone),
    });
    const refused: [DateFieldError | null, DateFieldError | null] = [...store.get().refused];

    refused[end] = 'error' in reading ? reading.error : null;
    store.set({ refused });

    return !('error' in reading);
  };

  return {
    error,
    message,
    /** The format to type as a screen reader hears it on the field: "For example 31/12/2026". */
    example: () => (context.options().exampleText ?? englishExampleText)(format().example),
    /** The calendar button's name in the app's words, with the dates in full; ui-sdk's own without them. */
    chooseName: (state: DatePickerFieldState) =>
      context.options().chooseText?.(longDates(JSON.parse(state.value), language())),
    /** The popup's name: the same words, without the dates its calendar shows. */
    popupName: () => context.options().chooseText?.(null),
    /** The format to type, `DD/MM/YYYY`. */
    placeholder: () => format().placeholder,
    check,
    /** Each field's own check, the same function from render to render. */
    checks: [(text: string) => check(0, text), (text: string) => check(1, text)] as const,
    /**
     * ui-sdk's value and whether it refuses an input, as its root renders them: a new value
     * drops what the check refused before it.
     */
    seen(value: unknown, invalid: boolean) {
      const key = valueKey(value);

      store.set(
        key === store.get().value
          ? { headlessInvalid: invalid }
          : { value: key, refused: NO_REFUSALS, headlessInvalid: invalid },
      );
    },
    /**
     * Clear was pressed: what the check refused goes with its text, which was never the value, so
     * no new value drops it. ui-sdk empties the fields; the popup Clear was pressed in closes.
     */
    cleared() {
      store.set({ refused: NO_REFUSALS });
      context.options().onClear?.();
      context.options().picker?.setOpen(false);
    },
  };
}

/**
 * What the kit adds to ui-sdk's date picker, without React: the check of what is typed (a
 * date half-typed, one that doesn't exist or one past `min`/`max` stays in the field,
 * refused, and the value doesn't change), the reason in words (`errorText`), said to a
 * screen reader and under the box, the field's validity, and the parts that show them. Its
 * parts render over ui-sdk's (the root, the inputs, Clear) and beside them (the box, the
 * error), and find the picker's instance from where they stand: DatePicker, DateRangePicker
 * and DateTimePicker share them all.
 */
export const datePickerField = definePrimitive({
  name: 'date-picker-field',
  options: {
    locale: 'string',
    mode: 'string',
    min: 'string',
    max: 'string',
    today: 'string',
    timeZone: 'string',
    disabled: 'boolean',
    months: 'number',
    error: 'value',
    errorText: 'value',
    exampleText: 'value',
    chooseText: 'value',
    initialValue: 'value',
    onErrorChange: 'callback',
    onClear: 'callback',
    picker: 'value',
  },
  state: initialState,
  sync: (options: DatePickerFieldOptions) => ({
    error: options.error ?? null,
    disabled: options.disabled ?? false,
    months: options.months ?? 1,
  }),
  api: createApi,
  slots: (slot) => ({
    root: slot({}),
    group: slot<object, { message: string | null; example: string }>({
      attrs: (state, { api }) => ({
        'data-slot': 'date-picker-group',
        'data-invalid': api.error(state) ? '' : undefined,
        'data-disabled': state.disabled ? '' : undefined,
      }),
      state: (state, { api }) => ({ message: api.message(state), example: api.example() }),
      // A press on the box's padding focuses its first field, as an input group's does.
      bind: (el) => {
        const onPointerDown = (event: PointerEvent) => {
          if (event.target === el) {
            event.preventDefault();
            el.querySelector('input')?.focus();
          }
        };

        el.addEventListener('pointerdown', onPointerDown);

        return () => el.removeEventListener('pointerdown', onPointerDown);
      },
    }),
    status: slot<object, { message: string | null }>({
      attrs: () => ({ 'data-slot': 'date-picker-status', 'aria-live': 'polite' }),
      state: (state, { api }) => ({ message: api.message(state) }),
    }),
    error: slot<object, { message: string | null }>({
      present: (state, { api }) => api.error(state) !== null,
      attrs: () => ({ 'data-slot': 'date-picker-error' }),
      state: (state, { api }) => ({ message: api.message(state) }),
    }),
    // The value says which field it is: ui-sdk tells a slot's parts apart by it, so each
    // field's handlers read their own.
    input: slot<{ value: 'start' | 'end' }, { check: (text: string) => boolean }>({
      props: { value: 'string' },
      state: (_state, { api, props }) => ({ check: api.checks[props.value === 'end' ? 1 : 0] }),
      // ui-sdk marks what it refuses itself; these mark what the check refused before it.
      attrs: (state, { props, api }) => {
        const refused = state.refused[props.value === 'end' ? 1 : 0] !== null;

        return {
          inputmode: 'decimal',
          enterkeyhint: 'done',
          placeholder: api.placeholder(),
          // The end's field has no label of its own: the Field's names the start.
          'aria-label': props.value === 'end' ? 'End date' : undefined,
          'aria-invalid': refused ? 'true' : undefined,
          'data-invalid': refused ? '' : undefined,
        };
      },
      // Ours run before ui-sdk's: a refused text skips its commit, so the value stays. Blur
      // is DatePickerInput's: ui-sdk commits on `focusout`, which can't be canceled, so only
      // React's own event carries the refusal to ui-sdk's handler after it.
      on: {
        keydown: (event, { api, props }) => {
          const input = event.target as HTMLInputElement;

          if (event.key === 'Enter' && !api.check(props.value === 'end' ? 1 : 0, input.value)) {
            event.preventDefault();
          }
        },
      },
      // What the check refused blocks the form's submit as ui-sdk's own refusals do ("Enter a
      // valid date."): the input's validity says why, so a Field shows it too. The field
      // clears only the message it set, never ui-sdk's.
      bind: (el, part) => {
        const input = el as HTMLInputElement;
        let set: string | null = null;

        const apply = () => {
          const state = part.store.get();
          const refusing = state.refused[part.props.value === 'end' ? 1 : 0]
            ? part.api.message(state)
            : null;

          if (refusing) {
            input.setCustomValidity(refusing);
            set = refusing;
          } else if (set !== null) {
            if (input.validationMessage === set) {
              input.setCustomValidity('');
            }

            set = null;
          }
        };

        apply();

        return part.store.subscribe(apply);
      },
    }),
    // Both names go under the caller's own `aria-label`, and over ui-sdk's English only when
    // the app words them.
    trigger: slot({
      attrs: (state, { api }) => ({ 'aria-label': api.chooseName(state) }),
    }),
    content: slot<object, { months: number }>({
      attrs: (_state, { api }) => ({ 'aria-label': api.popupName() }),
      state: (state) => ({ months: state.months }),
    }),
    // Over ui-sdk's Clear, which empties the fields and moves the focus to the first.
    clear: slot({
      on: {
        click: (_event, { api }) => {
          api.cleared();
        },
      },
    }),
  }),
});

/** The value in full, as in ui-sdk's own name: `Saturday, 21 November 2026`, or a range's two ends. */
function longDates(value: DatePickerFieldValue, language: string): string | null {
  if (value === null) {
    return null;
  }

  return typeof value === 'string'
    ? formatDate(value, language)
    : value.map((date) => formatDate(date, language)).join(' – ');
}

/** `21.11.2026` as the field shows a date, for `'2026-11-21'`. */
function shortDate(date: string, language: string): string {
  return formatDate(date, language, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).replace(/[‎‏]/g, '');
}

/* What a typed text is: a date (`null` for none), or why it can't be taken. */
type DateTextReading = { date: string | null } | { error: DateFieldError };

interface DateTextRules {
  /** The `Intl` locale the calendar reads (`en-GB`, `de`, `fr`). */
  language: string;
  min?: string | undefined;
  max?: string | undefined;
  /** Today, `'2026-11-19'`: what a two-digit year is read around. */
  today?: string | undefined;
}

const DIGITS = /\d+/g;
const LETTER = /\p{L}/u;

/*
 * The typed text as a date (`null` for none), or why it isn't one that can be taken.
 *
 * What a typed date is, before ui-sdk takes it on Enter or blur. ui-sdk reads the text
 * itself (the locale's order, any separator, ISO, digits alone, month names), and reads
 * `21.11` or `21.11.2` as a date as well: this year's, or 2002 (beta.25). Here those are
 * half-typed, so the field says so instead of choosing a year nobody typed. The bounds are
 * told apart from a date that doesn't exist, so the message can name them; ui-sdk's state
 * says only that a text is invalid, not why.
 */
function readDateText(text: string, rules: DateTextRules): DateTextReading {
  const trimmed = text.trim();

  if (trimmed === '') {
    return { date: null };
  }

  const date = parseDate(
    trimmed,
    rules.language,
    rules.today ? { referenceDate: rules.today } : {},
  );

  // Not a date: a day that doesn't exist (`31.02.2026`), or words, are wrong; digits that
  // stop short (`21.1`) are half-typed.
  if (date === undefined) {
    const typing = /\d/.test(trimmed) && !isWhole(trimmed, rules.language);

    return { error: typing ? 'incomplete' : 'invalid' };
  }

  if (!isWhole(trimmed, rules.language)) {
    return { error: 'incomplete' };
  }

  if (rules.min && date < rules.min) {
    return { error: 'before-min' };
  }

  if (rules.max && date > rules.max) {
    return { error: 'after-max' };
  }

  return { date };
}

/*
 * Whether the text holds a whole date: a day, a month and a two- or four-digit year
 * (`21.11.2026`, `21.11.26`, `2026-11-21`, `21112026`, `21 noi 2026`). A date without its
 * year, or with one of one or three digits, is still being typed.
 */
function isWhole(text: string, language: string): boolean {
  const lengths = (text.match(DIGITS) ?? []).map((group) => group.length);
  const [first = 0] = lengths;

  // The month as a word: the day and the year are the digits.
  if (LETTER.test(text)) {
    return lengths.length === 2 && lengths.includes(4);
  }

  // Digits alone: the day, the month and the year written together.
  if (lengths.length === 1) {
    return first === 6 || first === 8;
  }

  if (lengths.length !== 3) {
    return false;
  }

  // ISO puts the year first, whatever the locale.
  const year = lengths[first === 4 ? 0 : datePattern(language).fields.indexOf('year')];

  return year === 2 || year === 4;
}
