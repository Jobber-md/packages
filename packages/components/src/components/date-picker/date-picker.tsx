'use client';

import { formatDate as formatIsoDate } from '@ui-sdk/core/date';
import type { ComponentProps, ReactNode } from 'react';

import {
  chooseDateLabel,
  PickerCalendar,
  PickerClear,
  PickerContent,
  PickerError,
  PickerFooter,
  PickerGroup,
  PickerInput,
  PickerRoot,
  PickerTrigger,
  usePicker,
} from './picker.js';
import type {
  PickerCalendarProps,
  PickerContentProps,
  PickerGroupProps,
  PickerInputProps,
  PickerLayoutProps,
  PickerOptions,
  PickerTriggerProps,
  PickerValueDetails,
} from './picker.js';

// A date picker's controller, ui-sdk's: DatePicker, DateRangePicker and DateTimePicker take it.
export { createDatePickerController } from '@ui-sdk/react/date-picker';
export type { DatePickerController } from '@ui-sdk/react/date-picker';

/** Why the value changed (`item-press`, `input-commit`, `clear-press`, `reset`…), and the event. */
export type DatePickerValueDetails = PickerValueDetails;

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

/** The picker's day in the locale's medium format, or `null`. */
function useShownDate() {
  const { value, locale } = usePicker();

  return formatDate(typeof value === 'string' ? value : null, locale);
}

export type DatePickerGroupProps = PickerGroupProps;

/** The field's box: the text field and the calendar button. `size`: sm, md, lg, xl. */
export function DatePickerGroup(props: DatePickerGroupProps) {
  return <PickerGroup dataSlot="date-picker-group" {...props} />;
}

export type DatePickerInputProps = PickerInputProps;

/**
 * The text field: a Field's control (its label names it). The placeholder is the format
 * (`DD/MM/YYYY`) unless one is given.
 */
export function DatePickerInput(props: DatePickerInputProps) {
  return <PickerInput {...props} />;
}

export type DatePickerTriggerProps = PickerTriggerProps;

/** The calendar button at the box's end, named "Choose date, 30 Oct 2026". */
export function DatePickerTrigger(props: DatePickerTriggerProps) {
  return <PickerTrigger label={chooseDateLabel(useShownDate())} {...props} />;
}

/** Why a typed date is refused, under the box, for a picker outside a form's field. */
export function DatePickerError(props: Omit<ComponentProps<'p'>, 'children'>) {
  return <PickerError dataSlot="date-picker-error" {...props} />;
}

/** The popup under the box; placement props (`align`, `side`) and `className` go to it. */
export function DatePickerContent(props: PickerContentProps) {
  return <PickerContent label="Choose date" {...props} />;
}

/** A row under the calendar for the clear button and the like. */
export function DatePickerFooter(props: ComponentProps<'div'>) {
  return <PickerFooter dataSlot="date-picker-footer" {...props} />;
}

export type DatePickerCalendarProps = PickerCalendarProps;

/** The calendar of the popup: picks a day and closes. `labels`, `caption`, `marked`, `size`. */
export function DatePickerCalendar(props: DatePickerCalendarProps) {
  return <PickerCalendar dataSlot="date-picker-calendar" {...props} />;
}

/** Empties the picker and closes it; a button for the popup's footer, its text as children. */
export function DatePickerClear(props: ComponentProps<typeof PickerClear>) {
  return <PickerClear {...props} />;
}

/** `30 Oct 2026` in the locale's medium format, for `'2026-10-30'`; `null` for no day. */
export function formatDate(value: string | null, locale: string): string | null {
  return value ? formatIsoDate(value, locale, { dateStyle: 'medium' }) : null;
}
