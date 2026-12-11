'use client';

import type { ChangeDetails } from '@ui-sdk/core';
import { datePattern, formatDate as formatIsoDate, parseDate, todayDate } from '@ui-sdk/core/date';
import * as Headless from '@ui-sdk/react/date-picker';
import type { DatePickerValueChangeReason } from '@ui-sdk/react/date-picker';
import { useFieldControl } from '@ui-sdk/react/field';
import { CalendarIcon } from 'lucide-react';
import { createContext, use, useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentProps, ReactNode, Ref, RefObject } from 'react';

import { CalendarMonths } from '#/components/calendar/calendar-months.js';
import type { CalendarLabels, CalendarMonthFormat } from '#/components/calendar/calendar-months.js';
import type { CalendarSize } from '#/components/calendar/calendar-variants.js';
import type { ControlSize } from '#/components/input/control-size.js';
import { useLocale } from '#/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

// A date picker's controller, ui-sdk's: DatePicker, DateRangePicker and DateTimePicker take it.
export { createDatePickerController } from '@ui-sdk/react/date-picker';
export type { DatePickerController } from '@ui-sdk/react/date-picker';

/** Why the value changed (`item-press`, `input-commit`, `clear-press`, `reset`…), and the event. */
export type DatePickerValueDetails = ChangeDetails<DatePickerValueChangeReason>;

export interface DatePickerProps
  extends Omit<PickerOptions, 'startName' | 'endName'>, PickerLayoutProps {
  /** The chosen day, `'2026-11-01'`; `null` for none. Leave unset for an uncontrolled picker. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: ((value: string | null, details: DatePickerValueDetails) => void) | undefined;
  /** The first month shown on opening; else the chosen day's, else today's. */
  defaultMonth?: string | undefined;
  /**
   * The language of the format to type and of the calendar (`en-GB`, `de`): its order of day
   * and month and its first day of the week. The LocaleProvider's by default, else the page's `lang`.
   */
  locale?: string | undefined;
  children?: ReactNode;
}

/**
 * A day, typed or chosen in a calendar, on ui-sdk's DatePicker (its text field, popup, keys
 * and focus). The field takes the date in the format of the app's language, and the button
 * at its end opens the calendar on the typed month. Without children it draws all of it: the
 * box (`size`), why a typed date is refused under it, the calendar (`calendarLabels`) and, with
 * `clearable`, a Clear under it:
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Start date</FieldLabel>
 *   <DatePicker value={day} onValueChange={setDay} clearable />
 * </Field>
 * ```
 *
 * Children replace that layout, for one of one's own:
 *
 * ```tsx
 * <Field invalid={…}>
 *   <FieldLabel>Start date</FieldLabel>
 *   <DatePicker value={day} onValueChange={setDay} locale={locale} onErrorChange={…}>
 *     <DatePickerGroup>
 *       <DatePickerInput />
 *       <DatePickerTrigger />
 *     </DatePickerGroup>
 *     <DatePickerContent>
 *       <DatePickerCalendar labels={calendarLabels} />
 *       <DatePickerFooter>
 *         <DatePickerClear>Clear</DatePickerClear>
 *       </DatePickerFooter>
 *     </DatePickerContent>
 *   </DatePicker>
 *   <FieldError>…</FieldError>
 * </Field>
 * ```
 *
 * The value is an ISO date, `'2026-11-01'`, or `null`. A typed date is taken on Enter or
 * blur; one half-typed, that doesn't exist or is past `min`/`max` stays in the field,
 * refused, and `onErrorChange` gets the reason (a form's field shows it and holds the
 * submit; outside a form, `DatePickerError` shows it). Choosing a day closes the popup and
 * returns the focus to the calendar button; the footer is for optional values, which the
 * clear button empties. The calendar's options (`min`, `max`, `unavailable`, `months`,
 * `today`) go on the root: ui-sdk's date picker is the calendar.
 *
 * In a plain form, `name` submits the ISO date (a Field's `name` too), `required` holds an
 * empty submit, and a refused text holds it as well, its reason the input's validity. A
 * `controller` (`createDatePickerController`) sets the value, opens it or focuses a day.
 *
 * DateRangePicker and DateTimePicker are built on its root and its parts, each with its own
 * value, slots and texts.
 */
export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  size,
  calendarLabels,
  clearable,
  clearText,
  children,
  ...props
}: DatePickerProps) {
  return (
    <PickerRoot
      mode="single"
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next, details) =>
        onValueChange?.(typeof next === 'string' ? next : null, details)
      }
      {...props}
    >
      {children ?? (
        <>
          <DatePickerGroup size={size}>
            <DatePickerInput />
            <DatePickerTrigger />
          </DatePickerGroup>
          <DatePickerError />
          <DatePickerContent>
            <DatePickerCalendar labels={calendarLabels} />
            {clearable ? (
              <DatePickerFooter>
                <DatePickerClear>{clearText}</DatePickerClear>
              </DatePickerFooter>
            ) : null}
          </DatePickerContent>
        </>
      )}
    </PickerRoot>
  );
}

export type DatePickerGroupProps = ComponentProps<'div'> & {
  /** The box's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density. */
  size?: ControlSize | undefined;
};

/**
 * The field's box: the text field (a range's two, a DateTimePicker's time beside it) and
 * the calendar button, with the focus outline of whichever has focus and red while what
 * was typed is refused. A press on its padding focuses the first field. It holds what a
 * screen reader needs and nobody sees: a date in the format to type, and the reason a
 * typed date is refused, said as it appears. `size`: sm, md, lg, xl.
 */
export function DatePickerGroup({ size = 'md', children, ...props }: DatePickerGroupProps) {
  const { example, message, disabled, groupRef } = usePicker();
  // In a Field, the field's error describes the input; outside one, the hint says it.
  const inField = useFieldControl() !== null;

  return (
    <div
      ref={(element) => {
        groupRef.current = element;

        return element ? listenOnGroup(element) : undefined;
      }}
      data-slot="date-picker-group"
      data-size={size}
      data-invalid={message ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      // After ours, so a sibling picker's box takes its own slot.
      {...props}
    >
      {/* Before the fields, so the calendar button is the box's last part and rounds its corner. */}
      <Headless.DatePickerHint>
        {inField || !message ? example : `${message} ${example}`}
      </Headless.DatePickerHint>
      <span data-slot="date-picker-status" aria-live="polite">
        {message}
      </span>
      {children}
    </div>
  );
}

export type DatePickerInputProps = Loose<
  Omit<ComponentProps<typeof Headless.DatePickerInput>, 'end'>
>;

/**
 * The text field: a Field's control (its label names it). The date is typed in the format of
 * the picker's locale (`21.11.2026` in German, `21/11/2026` in British English), shown as its
 * placeholder (`DD/MM/YYYY`) unless one is given; ISO (`2026-11-21`), digits alone
 * (`21112026`), a two-digit year and month names are read too. The phone opens its number
 * pad, with a key for the dots. Enter takes the date and, in a form, submits it, as a text
 * field does; a refused date stays and submits nothing.
 */
export function DatePickerInput(props: DatePickerInputProps) {
  return <PickerInput {...props} />;
}

export type DatePickerTriggerProps = Loose<ComponentProps<typeof Headless.DatePickerTrigger>>;

/**
 * The calendar button at the box's end, named "Choose date, 30 Oct 2026" (the date as the
 * field shows it); the caller's `aria-label` or `aria-labelledby` wins over it. Children
 * replace the icon.
 */
export function DatePickerTrigger({ children, ...props }: DatePickerTriggerProps) {
  const shown = useShownDate();

  return (
    <Headless.DatePickerTrigger aria-label={chooseDateLabel(shown)} {...defined(props)}>
      {children ?? <CalendarIcon aria-hidden />}
    </Headless.DatePickerTrigger>
  );
}

/**
 * Why what was typed is refused, under the box, for a picker outside a form's field (a
 * filter); a field shows it as its own error. Nothing while it's taken.
 */
export function DatePickerError(props: Omit<ComponentProps<'p'>, 'children'>) {
  const { message } = usePicker();

  return message ? (
    <p data-slot="date-picker-error" {...props}>
      {message}
    </p>
  ) : null;
}

/**
 * The popup: under the field's box, aligned to its start edge, 8px off it and clear of the
 * viewport's edges; placement props (`align`, `side`) and `className` go to it. ui-sdk names
 * it in English, "Choose date" unless given an `aria-label`. Focus goes to the calendar's day
 * with the tab stop (the chosen one, else today), so the arrow keys move through the month
 * straight away.
 */
export function DatePickerContent({
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Headless.DatePickerContent>>) {
  const { groupRef } = usePicker();
  // The box rather than the text field: a range's popup lines up with both its fields.
  const [anchor] = useState(() => ({
    getBoundingClientRect: () => groupRef.current?.getBoundingClientRect() ?? new DOMRect(),
  }));

  return (
    <Headless.DatePickerContent
      aria-label="Choose date"
      anchor={anchor}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
    />
  );
}

/** A row under the calendar for the clear button and the like, its items at the end. */
export function DatePickerFooter(props: ComponentProps<'div'>) {
  return <div data-slot="date-picker-footer" {...props} />;
}

export interface DatePickerCalendarProps {
  /** The day cell, which every other size follows: sm 28, md 32 (the default), lg 36 px. */
  size?: CalendarSize | undefined;
  /** The buttons' and selects' names: English by default, each the app's own in another language. */
  labels?: Partial<CalendarLabels> | undefined;
  /**
   * The first month's caption: the month and the year as selects (default), or its
   * name. The other months show their names.
   */
  caption?: 'selects' | 'label';
  /** Days with something on them (events): bold and underlined. */
  marked?: readonly string[];
  className?: string;
}

/**
 * The calendar of the popup, our Calendar's months over the picker's own calendar: picks a
 * day and closes.
 */
export function DatePickerCalendar({
  labels,
  caption = 'selects',
  marked = [],
  size = 'md',
  className,
  ...slot
}: DatePickerCalendarProps) {
  const { months, language, monthFormat } = usePicker();

  return (
    // The rest is a sibling picker's own `data-slot`, which takes the place of ours.
    <div data-slot="date-picker-calendar" data-size={size} className={className} {...slot}>
      <CalendarMonths
        months={months}
        language={language}
        monthFormat={monthFormat}
        labels={labels}
        caption={caption}
        marked={marked}
      />
    </div>
  );
}

/**
 * A small neutral ghost button that empties the picker and closes it, for the popup's footer:
 * "Clear" unless given its text. Its look is a button's (date-picker.css), by `data-variant`
 * and `data-tone`.
 */
export function DatePickerClear({
  onClick,
  children = 'Clear',
  ...props
}: Loose<ComponentProps<typeof Headless.DatePickerClear>>) {
  const { setOpen } = usePicker();

  return (
    <Headless.DatePickerClear
      {...defined(props)}
      onClick={(event) => {
        onClick?.(event);
        // ui-sdk's Clear only moves the focus to the field; the popup it was pressed in closes.
        setOpen(false);
      }}
      data-variant="ghost"
      data-tone="neutral"
    >
      {children}
    </Headless.DatePickerClear>
  );
}

/** `30 Oct 2026` in the locale's medium format, for `'2026-10-30'`; `null` for no day. */
export function formatDate(value: string | null, locale: string): string | null {
  return value ? formatIsoDate(value, locale, { dateStyle: 'medium' }) : null;
}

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

/*
 * What follows is the pickers' shared root and what it holds, which DateRangePicker and
 * DateTimePicker build on too. Its exports are for them alone: the index doesn't offer them
 * (`internalNames` in test/exports.test.mjs).
 */

/** The calendar's options and the popup's, as ui-sdk's DatePicker takes them on its root. */
export type PickerOptions = Loose<
  Omit<
    ComponentProps<typeof Headless.DatePicker>,
    | 'mode'
    | 'value'
    | 'defaultValue'
    | 'onValueChange'
    | 'locale'
    | 'children'
    | 'month'
    | 'onMonthChange'
    | 'closeOnSelect'
  >
> & {
  /**
   * Runs when the field starts or stops refusing what was typed, with the reason as
   * `errorText` words it (`null` once it's taken or replaced): a form keeps the old value
   * meanwhile, so it should refuse to submit and show the text under the field.
   */
  onErrorChange?: ((message: string | null) => void) | undefined;
  /**
   * Why a typed date is refused, under the field and to a screen reader. People see it, so an
   * app in another language passes its own; English by default ("There's no such date. Type
   * it like 31.12.2026.").
   */
  errorText?: DateErrorText | undefined;
  /**
   * The format to type as a screen reader hears it on the field, from a date in it
   * (`31.12.2026`): "For example 31.12.2026" by default.
   */
  exampleText?: ((example: string) => string) | undefined;
};

/** What a picker given no children draws with: its box's height, its calendar's names, a Clear. */
export interface PickerLayoutProps {
  /** The box's height in the layout it draws: sm 32, md 36 (the default), lg 40 px. */
  size?: ControlSize | undefined;
  /** The names of its calendar's buttons and selects, in the layout it draws. */
  calendarLabels?: Partial<CalendarLabels> | undefined;
  /** A Clear button under the calendar, for a value that may stay empty. */
  clearable?: boolean | undefined;
  /** The Clear button's text: "Clear" unless given. */
  clearText?: string | undefined;
}

/** The root's value as ui-sdk holds it: a day, `[start, end]`, or `null`. */
export type HeadlessValue = Exclude<ComponentProps<typeof Headless.DatePicker>['value'], undefined>;

/** A picker's trigger as a screen reader names it: "Choose date", "Choose date, 30 Oct 2026". */
export function chooseDateLabel(value: string | null): string {
  return value ? `Choose date, ${value}` : 'Choose date';
}

/** The start's field (0) or a range's end's (1). */
type End = 0 | 1;

interface PickerContextValue {
  /** The root's value as ui-sdk holds it: a day, `[start, end]`, or `null`. */
  value: HeadlessValue;
  /** The locale the picker formats and reads dates in (`en-GB`, `de`), and the calendar's. */
  locale: string;
  language: string;
  months: number;
  monthFormat: CalendarMonthFormat;
  disabled: boolean;
  /** The value can be seen but not changed: a DateTimePicker's time follows it. */
  readOnly: boolean;
  /** Opens or closes the popup, through ui-sdk's controller. */
  setOpen: (open: boolean) => void;
  /** The format to type, `DD/MM/YYYY`, and a date in it, `31/12/2026`. */
  format: { placeholder: string; example: string };
  /** Reads what was typed in a field on Enter or blur: false when it can't be taken, and why is shown. */
  check: (end: End, text: string) => boolean;
  /** Whether each field holds text it refused. */
  refused: readonly [boolean, boolean];
  /** Why the picker refuses what was typed, as `errorText` words it, or `null`. */
  message: string | null;
  /** The format to type as a screen reader hears it on the field. */
  example: string;
  /** The field's box, or a range's one button, which the popup lines up with. */
  groupRef: RefObject<HTMLElement | null>;
}

const PickerContext = createContext<PickerContextValue | null>(null);

export function usePicker() {
  const context = use(PickerContext);
  if (!context) {
    throw new Error('Date picker parts must be used inside their picker');
  }
  return context;
}

/** The month ui-sdk is given on the server, where nothing is chosen yet (see PickerRoot). */
const UNSHOWN_MONTH = '2000-01';

const valueKey = (value: HeadlessValue | undefined) => JSON.stringify(value ?? null);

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

/** What each field refused, for the value it was typed over: a new value drops them. */
interface Refusals {
  key: string;
  errors: readonly [DateTextFieldError, DateTextFieldError];
}

type DateTextFieldError = DateFieldError | null;

const NO_ERRORS = [null, null] as const;

interface PickerRootProps extends PickerOptions {
  mode: 'single' | 'range';
  value: HeadlessValue | undefined;
  defaultValue: HeadlessValue | undefined;
  onValueChange: (value: HeadlessValue, details: DatePickerValueDetails) => void;
  /** Whether picking a day (or a range's end) closes the popup. */
  closeOnSelect?: boolean;
  /** The first month shown when the popup opens; else the chosen day's, else today's. */
  defaultMonth?: string | undefined;
  /** The language of the format to type and of the calendar (`en-GB`, `de`); the LocaleProvider's by default. */
  locale?: string | undefined;
  /** A refusal of a part beside the dates, shown when they have none: a DateTimePicker's time. */
  error?: DateFieldError | null;
  children?: ReactNode;
}

/**
 * ui-sdk's DatePicker with our calendar's defaults: Monday first, the days of the months
 * around, short month and weekday names. Its open state, its form (`name`, `required`) and
 * its `controller` are ui-sdk's, as they are; the month it shows is ours: each opening starts
 * on `defaultMonth`, the chosen day's month (a typed one too) or today's, as a calendar
 * mounted on opening did. That also keeps ui-sdk from reading the clock while the server
 * renders the closed picker, which a prerender refuses: before the first opening it holds a
 * month nobody sees.
 *
 * What is typed goes through `readDateText` first, on Enter or blur: a date half-typed, one
 * that doesn't exist or one past `min` or `max` stays in the field, marked, with the reason
 * under it and to a screen reader, and the value doesn't change. ui-sdk takes the rest.
 */
export function PickerRoot({
  mode,
  value,
  defaultValue,
  onValueChange,
  closeOnSelect = true,
  defaultMonth,
  locale,
  error = null,
  onErrorChange,
  errorText = englishErrorText,
  exampleText = englishExampleText,
  onOpenChange,
  controller: given,
  months = 1,
  monthFormat = 'short',
  weekdayFormat = 'short',
  weekStartsOn,
  showOutsideDays = true,
  children,
  ...props
}: PickerRootProps) {
  const [refusals, setRefusals] = useState<Refusals>({ key: '', errors: NO_ERRORS });
  const groupRef = useRef<HTMLElement>(null);
  const language = useLocale(locale);
  const { min, max, today, timeZone } = props;

  const monthToShow = (shown: HeadlessValue | undefined, now: string | null) => {
    const day = typeof shown === 'string' ? shown : (shown?.[0] ?? now);

    if (defaultMonth) {
      return defaultMonth;
    }

    return day ? clampMonth(day.slice(0, 7), min, max) : UNSHOWN_MONTH;
  };

  // Without a month, a value or `today`, ui-sdk's calendar reads the clock as it is created
  // (beta.25, calendar-api: `initialMonth`), which a prerender refuses; and it shows the month
  // it was created with again on every opening that has no value chosen, after onOpenChange
  // below. So in the browser it starts on the month an opening shows, and on the server, which
  // renders the picker closed, it holds the month nobody sees.
  const [month, setMonth] = useState(() =>
    monthToShow(value ?? defaultValue, typeof window === 'undefined' ? null : todayDate(timeZone)),
  );
  // The caller's controller, or one of our own: the check reads the value through it.
  const [ownController] = useState(Headless.createDatePickerController);
  const controller = given ?? ownController;
  const [setOpen] = useState(() => (open: boolean) => {
    controller.setOpen(open);
  });

  // In a handler only: today is read from the clock.
  const check = (end: End, text: string) => {
    const reading = readDateText(text, {
      language,
      min,
      max,
      today: today ?? todayDate(timeZone),
    });
    const key = valueKey(controller.getValue());
    const errors: [DateTextFieldError, DateTextFieldError] =
      refusals.key === key ? [...refusals.errors] : [null, null];

    errors[end] = 'error' in reading ? reading.error : null;
    setRefusals({ key, errors });

    return !('error' in reading);
  };

  return (
    <Headless.DatePicker
      {...defined(props)}
      {...defined({ value, defaultValue })}
      mode={mode}
      onValueChange={(next, details) => onValueChange(next, details)}
      locale={language}
      months={months}
      monthFormat={monthFormat}
      weekdayFormat={weekdayFormat}
      {...(weekStartsOn === undefined ? {} : { weekStartsOn })}
      showOutsideDays={showOutsideDays}
      closeOnSelect={closeOnSelect}
      month={month}
      onMonthChange={setMonth}
      controller={controller}
      onOpenChange={(next, details) => {
        if (next) {
          setMonth(monthToShow(controller.getValue(), todayDate(timeZone)));
        }

        onOpenChange?.(next, details);
      }}
    >
      {(state) => {
        const own = refusals.key === valueKey(state.value) ? refusals.errors : NO_ERRORS;
        // What ui-sdk refuses after our check: a range's end before its start (or past its
        // limits), a day `unavailable` names.
        const refusedByHeadless = state.invalid
          ? mode === 'range'
            ? 'order'
            : 'unavailable'
          : null;

        return (
          <PickerContextProvider
            value={state.value}
            locale={language}
            language={language}
            months={months}
            monthFormat={monthFormat}
            disabled={state.disabled}
            readOnly={state.readOnly}
            setOpen={setOpen}
            check={check}
            own={own}
            error={own[0] ?? own[1] ?? refusedByHeadless ?? error}
            bounds={{ min, max }}
            onErrorChange={onErrorChange}
            errorText={errorText}
            exampleText={exampleText}
            groupRef={groupRef}
          >
            {children}
          </PickerContextProvider>
        );
      }}
    </Headless.DatePicker>
  );
}

interface PickerContextProviderProps extends Omit<
  PickerContextValue,
  'format' | 'refused' | 'message' | 'example'
> {
  own: readonly [DateTextFieldError, DateTextFieldError];
  error: DateFieldError | null;
  bounds: { min: string | undefined; max: string | undefined };
  onErrorChange: ((message: string | null) => void) | undefined;
  errorText: DateErrorText;
  exampleText: (example: string) => string;
  children?: ReactNode;
}

function PickerContextProvider({
  value,
  locale,
  language,
  months,
  monthFormat,
  disabled,
  readOnly,
  setOpen,
  check,
  own,
  error,
  bounds: { min, max },
  onErrorChange,
  errorText,
  exampleText,
  groupRef,
  children,
}: PickerContextProviderProps) {
  const format = useMemo(() => datePattern(language), [language]);
  const example = exampleText(format.example);
  const message = error
    ? errorText(error, {
        example: format.example,
        min: min ? shortDate(min, language) : '',
        max: max ? shortDate(max, language) : '',
      })
    : null;
  const [first, second] = own;
  const reported = useRef<string | null>(null);

  useEffect(() => {
    if (message !== reported.current) {
      reported.current = message;
      onErrorChange?.(message);
    }
  }, [message, onErrorChange]);

  const context = useMemo(
    () => ({
      value,
      locale,
      language,
      months,
      monthFormat,
      disabled,
      readOnly,
      setOpen,
      format,
      check,
      refused: [first !== null, second !== null] as const,
      message,
      example,
      groupRef,
    }),
    [
      value,
      locale,
      language,
      months,
      monthFormat,
      disabled,
      readOnly,
      setOpen,
      format,
      check,
      first,
      second,
      message,
      example,
      groupRef,
    ],
  );

  return <PickerContext value={context}>{children}</PickerContext>;
}

/** The picker's day in the locale's medium format, or `null`. */
function useShownDate() {
  const { value, locale } = usePicker();

  return formatDate(typeof value === 'string' ? value : null, locale);
}

/** `21.11.2026` as the field shows a date, for `'2026-11-21'`. */
function shortDate(date: string, language: string): string {
  return formatIsoDate(date, language, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).replace(/[‎‏]/g, '');
}

/** `month` (`2026-11`) kept within the months of `min` and `max`. */
function clampMonth(month: string, min: string | undefined, max: string | undefined): string {
  if (min && month < min.slice(0, 7)) {
    return min.slice(0, 7);
  }

  if (max && month > max.slice(0, 7)) {
    return max.slice(0, 7);
  }

  return month;
}

/**
 * A press on the box's padding focuses its first field, as an input group's does: on the
 * element itself, since the box isn't a control, the fields and the button in it are.
 */
function listenOnGroup(element: HTMLDivElement) {
  const onPointerDown = (event: PointerEvent) => {
    if (event.target === element) {
      event.preventDefault();
      element.querySelector('input')?.focus();
    }
  };

  element.addEventListener('pointerdown', onPointerDown);

  return () => element.removeEventListener('pointerdown', onPointerDown);
}

/**
 * A text field of the picker, DatePickerInput's, and with `end` a range's end's. What is
 * typed goes through the root's check on Enter or blur before ui-sdk commits it.
 */
export function PickerInput({
  end = false,
  placeholder,
  onKeyDown,
  onBlur,
  ref,
  ...props
}: DatePickerInputProps & { end?: boolean }) {
  const { format, check, refused, message } = usePicker();
  const at: End = end ? 1 : 0;
  const inputRef = useRef<HTMLInputElement | null>(null);
  // The message this field set on itself, so it clears its own and never ui-sdk's.
  const set = useRef<string | null>(null);
  const refusing = refused[at] ? message : null;

  // What the check refused blocks the form's submit as ui-sdk's own refusals do ("Enter a
  // valid date."): the input's validity says why, so a Field shows it too.
  useEffect(() => {
    const input = inputRef.current;

    if (!input) {
      return;
    }

    if (refusing) {
      input.setCustomValidity(refusing);
      set.current = refusing;
    } else if (set.current !== null) {
      if (input.validationMessage === set.current) {
        input.setCustomValidity('');
      }

      set.current = null;
    }
  }, [refusing]);

  return (
    <Headless.DatePickerInput
      inputMode="decimal"
      enterKeyHint="done"
      {...defined(props)}
      ref={(element: HTMLInputElement | null) => {
        inputRef.current = element;

        return assignRef(ref, element);
      }}
      end={end}
      placeholder={placeholder ?? format.placeholder}
      // ui-sdk marks what it refuses itself; this is what the check refused before it.
      aria-invalid={refused[at] ? true : undefined}
      data-invalid={refused[at] ? '' : undefined}
      // Ours run first: a refused text skips ui-sdk's commit, so the value stays as it was.
      onKeyDown={(event) => {
        onKeyDown?.(event);

        if (event.key === 'Enter' && !check(at, event.currentTarget.value)) {
          event.preventDefault();
        }
      }}
      onBlur={(event) => {
        onBlur?.(event);

        if (!check(at, event.currentTarget.value)) {
          event.preventDefault();
        }
      }}
    />
  );
}

/* Hands an element to the caller's ref as well: a function, or an object. */
function assignRef<T>(ref: Ref<T> | undefined, element: T | null) {
  if (typeof ref === 'function') {
    return ref(element);
  }

  if (ref) {
    ref.current = element;
  }

  return undefined;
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
