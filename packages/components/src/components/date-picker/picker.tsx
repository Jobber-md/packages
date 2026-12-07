'use client';

/*
 * What the three date pickers share, on ui-sdk's DatePicker: the root with our calendar
 * defaults and the check of what is typed, the field's box, the text field, the calendar
 * button at its end, the error, the popup with our calendar's months, the footer and the
 * clear button. Each picker wraps these with its own value and texts; nothing here is
 * exported from the package.
 */

import type { ChangeDetails } from '@ui-sdk/core';
import { formatDate } from '@ui-sdk/core/date';
import * as Sdk from '@ui-sdk/react/date-picker';
import type { DatePickerValueChangeReason } from '@ui-sdk/react/date-picker';
import { useFieldControl } from '@ui-sdk/react/field';
import { CalendarIcon } from 'lucide-react';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentProps, ReactNode, Ref, RefObject } from 'react';

import { buttonStyles } from '#/components/button/button.styles.js';
import { CalendarMonths } from '#/components/calendar/calendar-months.js';
import type { CalendarLabels, CalendarMonthFormat } from '#/components/calendar/calendar-months.js';
import { calendarStyles } from '#/components/calendar/calendar.styles.js';
import { useLocale } from '#/components/locale/locale.js';
import { popoverStyles } from '#/components/popover/popover.styles.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { ControlSize } from '#/styles/recipes.js';
import { cn, mergeClass } from '#/utils/cn.js';
import { todayDate } from '#/utils/today-date.js';
import type { VariantProps } from '#/utils/tv.js';

import { dateFormatOf, readDateText } from './date-picker.core.js';
import { datePickerStyles } from './date-picker.styles.js';

const styles = datePickerStyles();

const popover = popoverStyles();

const calendar = calendarStyles();

/**
 * A value that is controlled when `value` is given and kept here otherwise: a
 * DateTimePicker's, which joins ui-sdk's day and its time input's time into one.
 */
export function useControllableState<T, Details>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((value: T, details: Details) => void) | undefined,
): [T, (value: T, details: Details) => void] {
  const [own, setOwn] = useState(defaultValue);
  const controlled = value !== undefined;
  const set = useCallback(
    (next: T, details: Details) => {
      if (!controlled) {
        setOwn(next);
      }
      onChange?.(next, details);
    },
    [controlled, onChange],
  );
  return [controlled ? value : own, set];
}

/** Why a picker's value changed, as ui-sdk's DatePicker says it: a day pressed, a date typed… */
export type PickerValueDetails = ChangeDetails<DatePickerValueChangeReason>;

type SdkRootProps = ComponentProps<typeof Sdk.DatePicker>;

export type SdkValue = Exclude<SdkRootProps['value'], undefined>;

/** The calendar's options and the popup's, as ui-sdk's DatePicker takes them on its root. */
export type PickerOptions = Loose<
  Omit<
    SdkRootProps,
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

/** The start's field (0) or a range's end's (1). */
type End = 0 | 1;

interface PickerContextValue {
  /** The root's value as ui-sdk holds it: a day, `[start, end]`, or `null`. */
  value: SdkValue;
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

const valueKey = (value: SdkValue | undefined) => JSON.stringify(value ?? null);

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

/** A picker's trigger as a screen reader names it: "Choose date", "Choose date, 30 Oct 2026". */
export function chooseDateLabel(value: string | null): string {
  return value ? `Choose date, ${value}` : 'Choose date';
}

/** The same for a range: "Choose dates", "Choose dates, 30 Oct – 5 Nov 2026". */
export function chooseDatesLabel(value: string | null): string {
  return value ? `Choose dates, ${value}` : 'Choose dates';
}

/** What each field refused, for the value it was typed over: a new value drops them. */
interface Refusals {
  key: string;
  errors: readonly [DateTextFieldError, DateTextFieldError];
}

type DateTextFieldError = DateFieldError | null;

const NO_ERRORS = [null, null] as const;

interface PickerRootProps extends PickerOptions {
  mode: 'single' | 'range';
  value: SdkValue | undefined;
  defaultValue: SdkValue | undefined;
  onValueChange: (value: SdkValue, details: PickerValueDetails) => void;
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
  className,
  children,
  ...props
}: PickerRootProps) {
  const [refusals, setRefusals] = useState<Refusals>({ key: '', errors: NO_ERRORS });
  const groupRef = useRef<HTMLElement>(null);
  const language = useLocale(locale);
  const { min, max, today, timeZone } = props;

  const monthToShow = (shown: SdkValue | undefined, now: string | null) => {
    const day = typeof shown === 'string' ? shown : (shown?.[0] ?? now);

    if (defaultMonth) {
      return defaultMonth;
    }

    return day ? clampMonth(day.slice(0, 7), min, max) : UNSHOWN_MONTH;
  };

  // Without a month, a value or `today`, ui-sdk's calendar reads the clock as it is created
  // (beta.24, calendar-api: `initialMonth`), which a prerender refuses; and it shows the month
  // it was created with again on every opening that has no value chosen, after onOpenChange
  // below. So in the browser it starts on the month an opening shows, and on the server, which
  // renders the picker closed, it holds the month nobody sees.
  const [month, setMonth] = useState(() =>
    monthToShow(value ?? defaultValue, typeof window === 'undefined' ? null : todayDate(timeZone)),
  );
  // The caller's controller, or one of our own: the check reads the value through it.
  const [ownController] = useState(Sdk.createDatePickerController);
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
    <Sdk.DatePicker
      {...defined(props)}
      {...defined({ value, defaultValue })}
      mode={mode}
      // ui-sdk's root is a <div> around the field; it takes no room, as a popover's root.
      className={mergeClass('contents', className)}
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
        const refusedBySdk = state.invalid ? (mode === 'range' ? 'order' : 'unavailable') : null;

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
            error={own[0] ?? own[1] ?? refusedBySdk ?? error}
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
    </Sdk.DatePicker>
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
  const format = useMemo(() => dateFormatOf(language), [language]);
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

/** `21.11.2026` as the field shows a date, for `'2026-11-21'`. */
function shortDate(date: string, language: string): string {
  return formatDate(date, language, { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(
    /[‎‏]/g,
    '',
  );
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

export type PickerGroupProps = ComponentProps<'div'> & VariantProps<typeof datePickerStyles>;

/**
 * The field's box: the text field (a range's two, a DateTimePicker's time beside it) and
 * the calendar button, with the focus outline of whichever has focus and red while what
 * was typed is refused. A press on its padding focuses the first field. It holds what a
 * screen reader needs and nobody sees: a date in the format to type, and the reason a
 * typed date is refused, said as it appears.
 */
export function PickerGroup({
  dataSlot,
  size,
  className,
  children,
  ...props
}: PickerGroupProps & { dataSlot: string }) {
  const { example, message, disabled, groupRef } = usePicker();
  // In a Field, the field's error describes the input; outside one, the hint says it.
  const inField = useFieldControl() !== null;

  return (
    <div
      ref={(element) => {
        groupRef.current = element;

        return element ? listenOnGroup(element) : undefined;
      }}
      data-slot={dataSlot}
      data-invalid={message ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      className={cn(styles.group({ size }), className)}
      {...props}
    >
      {/* Before the fields, so the calendar button is the box's last part and rounds its corner. */}
      <Sdk.DatePickerHint className="sr-only">
        {inField || !message ? example : `${message} ${example}`}
      </Sdk.DatePickerHint>
      <span aria-live="polite" className="sr-only">
        {message}
      </span>
      {children}
    </div>
  );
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

export type PickerInputProps = Loose<Omit<ComponentProps<typeof Sdk.DatePickerInput>, 'end'>>;

/**
 * The text field a date is typed in, in the format of the picker's locale (`21.11.2026` in German,
 * `21/11/2026` in British English), shown as its placeholder (`DD/MM/YYYY`); ISO (`2026-11-21`),
 * digits alone (`21112026`), a two-digit year and month names are read too. The phone
 * opens its number pad, with a key for the dots. Enter takes the date and, in a form,
 * submits it, as a text field does; a refused date stays and submits nothing.
 */
export function PickerInput({
  end = false,
  className,
  placeholder,
  onKeyDown,
  onBlur,
  ref,
  ...props
}: PickerInputProps & { end?: boolean }) {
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
    <Sdk.DatePickerInput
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
      className={mergeClass(styles.input(), className)}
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

/** The dash between a range's two fields. */
export function PickerDash({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span aria-hidden className={cn(styles.dash(), className)} {...props}>
      –
    </span>
  );
}

export type PickerTriggerProps = Loose<ComponentProps<typeof Sdk.DatePickerTrigger>>;

/**
 * The calendar button at the box's end, named by the picker's `label` ("Choose date, 30 Oct
 * 2026", the date as the field shows it); the caller's `aria-label` or `aria-labelledby` wins
 * over it. Children replace the icon.
 */
export function PickerTrigger({
  label,
  className,
  children,
  ...props
}: PickerTriggerProps & { label: string }) {
  return (
    <Sdk.DatePickerTrigger
      aria-label={label}
      {...defined(props)}
      className={mergeClass(styles.trigger(), className)}
    >
      {children ?? <CalendarIcon aria-hidden />}
    </Sdk.DatePickerTrigger>
  );
}

/**
 * Why what was typed is refused, under the box, for a picker outside a form's field (a
 * filter); a field shows it as its own error. Nothing while it's taken.
 */
export function PickerError({
  dataSlot,
  className,
  ...props
}: Omit<ComponentProps<'p'>, 'children'> & { dataSlot: string }) {
  const { message } = usePicker();

  return message ? (
    <p data-slot={dataSlot} className={cn(styles.error(), className)} {...props}>
      {message}
    </p>
  ) : null;
}

/** A row under the calendar, its items at the end. */
export function PickerFooter({
  dataSlot,
  className,
  ...props
}: ComponentProps<'div'> & { dataSlot: string }) {
  return <div data-slot={dataSlot} className={cn(styles.footer(), className)} {...props} />;
}

/** A small ghost button that empties the value and closes the popup: "Clear" unless given its text. */
export function PickerClear({
  className,
  onClick,
  children = 'Clear',
  ...props
}: Loose<ComponentProps<typeof Sdk.DatePickerClear>>) {
  const { setOpen } = usePicker();

  return (
    <Sdk.DatePickerClear
      {...defined(props)}
      onClick={(event) => {
        onClick?.(event);
        setOpen(false);
      }}
      className={mergeClass(
        buttonStyles({ variant: 'ghost', tone: 'neutral', size: 'sm' }),
        className,
      )}
    >
      {children}
    </Sdk.DatePickerClear>
  );
}

export type PickerContentProps = Loose<ComponentProps<typeof Sdk.DatePickerContent>>;

/**
 * The popup: under the field's box, aligned to its start edge, 8px off it and clear of the
 * viewport's edges. ui-sdk names it in English ("Choose date"): the picker passes `label`.
 * Focus goes to the calendar's day with the tab stop (the chosen one, else today), so the
 * arrow keys move through the month straight away.
 */
export function PickerContent({
  label,
  className,
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: PickerContentProps & { label: string }) {
  const { groupRef } = usePicker();
  // The box rather than the text field: a range's popup lines up with both its fields.
  const [anchor] = useState(() => ({
    getBoundingClientRect: () => groupRef.current?.getBoundingClientRect() ?? new DOMRect(),
  }));

  return (
    <Sdk.DatePickerContent
      aria-label={label}
      anchor={anchor}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
      className={mergeClass(cn(popover.content(), styles.popup()), className)}
    />
  );
}

export interface PickerCalendarProps extends VariantProps<typeof calendarStyles> {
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

/** The calendar of the popup: our Calendar's months over the picker's own calendar. */
export function PickerCalendar({
  dataSlot,
  labels,
  caption = 'selects',
  marked = [],
  size,
  className,
}: PickerCalendarProps & { dataSlot: string }) {
  const { months, language, monthFormat } = usePicker();

  return (
    <div data-slot={dataSlot} className={cn(calendar.root({ size }), className)}>
      <CalendarMonths
        months={months}
        language={language}
        monthFormat={monthFormat}
        labels={labels}
        caption={caption}
        marked={marked}
        size={size}
      />
    </div>
  );
}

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
