'use client';

import type { ChangeDetails } from '@ui-sdk/core';
import { todayDate } from '@ui-sdk/core/date';
import * as Headless from '@ui-sdk/react/date-picker';
import type { DatePickerValueChangeReason } from '@ui-sdk/react/date-picker';
import { useFieldControl } from '@ui-sdk/react/field';
import { mergeProps, usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PrimitiveHandle } from '@ui-sdk/react/primitive';
import { useLayoutEffect, useRef, useState } from 'react';
import type { ComponentProps, ReactNode, Ref } from 'react';

import { CalendarMonths } from '#/components/calendar/calendar.js';
import type { CalendarLabels } from '#/components/calendar/calendar.js';
import { useLocale } from '#/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import type { DatePickerSize } from './date-picker-variants.js';
import { datePickerField } from './date-picker.primitive.js';
import type { DateErrorText, DateFieldError } from './date-picker.primitive.js';

export type { DateErrorText, DateFieldError } from './date-picker.primitive.js';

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
 *       <CalendarMonths labels={calendarLabels} />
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
 * DateRangePicker and DateTimePicker are built on its root and take its parts as they are:
 * the box, the fields, the button, the error, the popup, the footer and Clear.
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
            <CalendarMonths months={props.months} labels={calendarLabels} />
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

export type DatePickerGroupProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The box's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density. */
  size?: DatePickerSize | undefined;
  children?: ReactNode;
};

/**
 * The field's box: the text field (a range's two, a DateTimePicker's time beside it) and
 * the calendar button, with the focus outline of whichever has focus and red while what
 * was typed is refused. A press on its padding focuses the first field. It holds what a
 * screen reader needs and nobody sees: a date in the format to type, and the reason a
 * typed date is refused, said as it appears. `size`: sm, md, lg, xl.
 */
export function DatePickerGroup({ size, children, ...props }: DatePickerGroupProps) {
  // In a Field, the field's error describes the input; outside one, the hint says it.
  const inField = useFieldControl() !== null;

  return usePart(
    datePickerField,
    'group',
    {},
    {
      render: <div {...props} data-size={size} />,
      children: (state) => (
        <>
          {/* Before the fields, so the calendar button is the box's last part and rounds its corner. */}
          <Headless.DatePickerHint>
            {inField || !state.message ? state.example : `${state.message} ${state.example}`}
          </Headless.DatePickerHint>
          <PickerStatus />
          {children}
        </>
      ),
    },
  );
}

/** The reason a typed date is refused, said to a screen reader as it appears. */
function PickerStatus() {
  return usePart(datePickerField, 'status', {}, { children: (state) => state.message }, 'span');
}

export type DatePickerInputProps = Loose<ComponentProps<typeof Headless.DatePickerInput>>;

/**
 * A text field: a Field's control (its label names it), and with `end` a range's end's,
 * "End date" unless named. The date is typed in the format of the picker's locale
 * (`21.11.2026` in German, `21/11/2026` in British English), shown as its placeholder
 * (`DD/MM/YYYY`) unless one is given; ISO (`2026-11-21`), digits alone (`21112026`), a
 * two-digit year and month names are read too. The phone opens its number pad, with a key
 * for the dots. Enter takes the date and, in a form, submits it, as a text field does; a
 * refused date stays and submits nothing.
 */
export function DatePickerInput({ end, render, onBlur, ...props }: DatePickerInputProps) {
  return usePart(
    datePickerField,
    'input',
    { value: end ? 'end' : 'start' },
    {
      render: (input, state) => (
        <Headless.DatePickerInput
          {...mergeProps(input, defined({ ...props, end, render }))}
          // Before ui-sdk's commit on blur: a refused text skips it, so the value stays.
          onBlur={(event) => {
            onBlur?.(event);

            if (!event.isDefaultPrevented() && !state.check(event.currentTarget.value)) {
              event.preventDefault();
            }
          }}
        />
      ),
    },
    'input',
  );
}

export type DatePickerTriggerProps = Loose<ComponentProps<typeof Headless.DatePickerTrigger>>;

/**
 * The calendar button at the box's end, which ui-sdk names by the value ("Choose date,
 * Friday, 30 October 2026"; "Choose dates, …" for a range) in English, or the root's
 * `chooseText` in the app's words; the caller's `aria-label` wins over both. Children replace
 * the icon.
 */
export function DatePickerTrigger({ children, ...props }: DatePickerTriggerProps) {
  return usePart(
    datePickerField,
    'trigger',
    {},
    {
      render: (
        <Headless.DatePickerTrigger {...defined(props)}>
          {children ?? <span data-slot="date-picker-trigger-icon" aria-hidden />}
        </Headless.DatePickerTrigger>
      ),
    },
    'button',
  );
}

/**
 * Why what was typed is refused, under the box, for a picker outside a form's field (a
 * filter); a field shows it as its own error. Nothing while it's taken.
 */
export function DatePickerError(props: Omit<ComponentProps<'p'>, 'children'>) {
  return usePart(
    datePickerField,
    'error',
    {},
    { render: <p {...props} />, children: (state) => state.message },
    'p',
  );
}

export type DatePickerContentProps = Loose<ComponentProps<typeof Headless.DatePickerContent>>;

/**
 * The popup: under the field's box (or a range's button), aligned to its start edge, 8px off
 * it and clear of the viewport's edges; placement props (`align`, `side`) and `className` go
 * to it. ui-sdk names it ("Choose date"), or the root's `chooseText`, unless given an
 * `aria-label`. Focus goes to the calendar's day with the tab stop (the chosen one, else
 * today), so the arrow keys move through the month straight away. Without children it holds
 * the calendar's months (as many as the root's `months`); children replace them, with
 * `CalendarMonths` among them.
 */
export function DatePickerContent({
  sideOffset = 8,
  collisionPadding = 8,
  children,
  ref,
  ...props
}: DatePickerContentProps) {
  const own = useRef<HTMLElement | null>(null);
  // The box rather than the text field: a range's popup lines up with both its fields.
  const [anchor] = useState(() => ({
    getBoundingClientRect: () => anchorOf(own.current)?.getBoundingClientRect() ?? new DOMRect(),
  }));

  return usePart(
    datePickerField,
    'content',
    {},
    {
      ...(children === undefined && {
        children: (state) => <CalendarMonths months={state.months} />,
      }),
      render: (
        <Headless.DatePickerContent
          anchor={anchor}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          {...defined({ ...props, children })}
          ref={(element: HTMLDivElement | null) => {
            own.current = element;

            return assignRef(ref, element);
          }}
        />
      ),
    },
  );
}

/** What the popup lines up with: its picker's box, a range's one button, else its calendar button. */
function anchorOf(content: HTMLElement | null) {
  return content
    ?.closest("[data-slot='date-picker']")
    ?.querySelector(
      "[data-slot='date-picker-group'], [data-slot='date-range-picker-button'], [data-slot='date-picker-trigger']",
    );
}

/** A row under the calendar for the clear button and the like, its items at the end. */
export function DatePickerFooter(props: ComponentProps<'div'>) {
  return <div data-slot="date-picker-footer" {...props} />;
}

export type DatePickerClearProps = Loose<ComponentProps<typeof Headless.DatePickerClear>>;

/**
 * Empties the picker and closes it, for the popup's footer: "Clear" unless given its text. It takes
 * no variants: its look is its slot's, `date-picker-clear` (a small quiet button in date-picker.css).
 */
export function DatePickerClear({ children = 'Clear', render, ...props }: DatePickerClearProps) {
  return usePart(
    datePickerField,
    'clear',
    {},
    { render: <Headless.DatePickerClear {...defined({ ...props, children, render })} /> },
    'button',
  );
}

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
  /**
   * The calendar button's name for a screen reader, from the chosen dates in the picker's locale
   * (`null` while none is), and the popup's, which is asked for with `null`: "Choose date,
   * Friday, 30 October 2026" and "Choose date" by default, "Choose dates" for a range. A
   * range's button that shows its text (`trigger="button"`) gives that text in place of the
   * dates.
   */
  chooseText?: ((dates: string | null) => string) | undefined;
};

/** What a picker given no children draws with: its box's height, its calendar's names, a Clear. */
export interface PickerLayoutProps {
  /** The box's height in the layout it draws: sm 32, md 36 (the default), lg 40 px. */
  size?: DatePickerSize | undefined;
  /** The names of its calendar's buttons and selects, in the layout it draws. */
  calendarLabels?: Partial<CalendarLabels> | undefined;
  /** A Clear button under the calendar, for a value that may stay empty. */
  clearable?: boolean | undefined;
  /** The Clear button's text: "Clear" unless given. */
  clearText?: string | undefined;
}

/** The root's value as ui-sdk holds it: a day, `[start, end]`, or `null`. */
export type HeadlessValue = Exclude<ComponentProps<typeof Headless.DatePicker>['value'], undefined>;

/** The root's value as ui-sdk holds it: a day, `[start, end]`, or `null`. */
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
  /** Clear was pressed, whether or not there was a day to clear: a DateTimePicker empties its time. */
  onClear?: (() => void) | undefined;
  children?: ReactNode;
}

/** The month ui-sdk is given on the server, where nothing is chosen yet (see PickerRoot). */
const UNSHOWN_MONTH = '2000-01';

/**
 * ui-sdk's DatePicker with our calendar's defaults (Monday first, the days of the months
 * around, short month and weekday names) and the kit's own primitive over it,
 * `datePickerField`, whose parts find it from where they stand. Its open state, its form
 * (`name`, `required`) and its `controller` are ui-sdk's, as they are; the month it shows is
 * ours: each opening starts on `defaultMonth`, the chosen day's month (a typed one too) or
 * today's, as a calendar mounted on opening did. That also keeps ui-sdk from reading the
 * clock while the server renders the closed picker, which a prerender refuses: before the
 * first opening it holds a month nobody sees.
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
  onClear,
  onErrorChange,
  errorText,
  exampleText,
  chooseText,
  onOpenChange,
  controller: given,
  months = 1,
  monthFormat = 'short',
  weekdayFormat = 'short',
  weekStartsOn,
  showOutsideDays = true,
  disabled,
  children,
  ...props
}: PickerRootProps) {
  const language = useLocale(locale);
  const inField = useFieldControl();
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
  // The caller's controller, or one of our own: Clear closes the popup through it.
  const [ownController] = useState(Headless.createDatePickerController);
  const controller = given ?? ownController;

  const field = usePrimitive(datePickerField, {
    locale: language,
    mode,
    min,
    max,
    today,
    timeZone,
    disabled: disabled || inField?.disabled,
    months,
    error,
    errorText,
    exampleText,
    chooseText,
    initialValue: value ?? defaultValue,
    onErrorChange,
    onClear,
    picker: controller,
  });

  return usePart(
    field,
    'root',
    {},
    {
      render: (root) => (
        <Headless.DatePicker
          {...root}
          {...defined(props)}
          {...defined({ value, defaultValue, disabled })}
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
          {(state) => (
            <>
              <PickerSeen field={field} value={state.value} invalid={state.invalid} />
              {children}
            </>
          )}
        </Headless.DatePicker>
      ),
    },
  );
}

/*
 * ui-sdk's value and whether it refuses an input, handed to the field's primitive as ui-sdk's
 * root renders them: a new value drops what the check refused, and what ui-sdk refuses after
 * the check (a range's end before its start, an unavailable day) gets its reason. ui-sdk's
 * state reaches its root's render alone, so this is where the two meet.
 */
function PickerSeen({
  field,
  value,
  invalid,
}: {
  field: PrimitiveHandle<typeof datePickerField>;
  value: HeadlessValue;
  invalid: boolean;
}) {
  const key = JSON.stringify(value);

  useLayoutEffect(() => {
    field.api.seen(JSON.parse(key), invalid);
  }, [field, key, invalid]);

  return null;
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
