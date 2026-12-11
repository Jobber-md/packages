'use client';

import type { ChangeDetails } from '@ui-sdk/core';
import * as HeadlessField from '@ui-sdk/react/field';
import * as Headless from '@ui-sdk/react/time-input';
import type { TimeInputValueChangeReason } from '@ui-sdk/react/time-input';
import { createContext, use, useCallback, useMemo, useState } from 'react';
import type { ComponentProps, FocusEvent, ReactNode } from 'react';

import {
  chooseDateLabel,
  DatePickerCalendar,
  DatePickerClear,
  DatePickerContent,
  DatePickerError,
  DatePickerFooter,
  DatePickerGroup,
  DatePickerInput,
  DatePickerTrigger,
  formatDate,
  PickerRoot,
  usePicker,
} from '#/components/date-picker/date-picker.js';
import type {
  DatePickerCalendarProps,
  DatePickerGroupProps,
  DatePickerInputProps,
  DatePickerTriggerProps,
  DatePickerValueDetails,
  PickerLayoutProps,
  PickerOptions,
} from '#/components/date-picker/date-picker.js';
import { useLocale } from '#/locale/locale.js';
import { withSlot } from '#/sdk/with-slot.js';

interface DateTimePickerContextValue {
  value: string | null;
  /** The value's time, `'09:30'`, or the one typed while there is no day yet; `null` for none. */
  time: string | null;
  setTime: (time: string, details: ChangeDetails<TimeInputValueChangeReason>) => void;
  /** Whether the time has a part left empty after the focus left it. */
  setTimeIncomplete: (incomplete: boolean) => void;
  locale: string;
}

const DateTimePickerContext = createContext<DateTimePickerContextValue | null>(null);

function useDateTimePicker() {
  const context = use(DateTimePickerContext);
  if (!context) {
    throw new Error('DateTimePicker parts must be used inside <DateTimePicker>');
  }
  return context;
}

/** Why the value changed: the day (as DatePicker's) or the time typed or stepped. */
export type DateTimePickerValueDetails =
  | DatePickerValueDetails
  | ChangeDetails<TimeInputValueChangeReason>;

export interface DateTimePickerProps
  extends Omit<PickerOptions, 'name' | 'form' | 'startName' | 'endName'>, PickerLayoutProps {
  /**
   * The chosen moment, wall time to the minute: `'2026-11-01T09:30'`; `null` for none.
   * Leave unset for an uncontrolled picker.
   */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: ((value: string | null, details: DateTimePickerValueDetails) => void) | undefined;
  /**
   * The name the moment submits under in a plain form, `'2026-11-01T09:30'`: give it here, not
   * to a Field, whose name ui-sdk's day would submit under too.
   */
  name?: string | undefined;
  /** The id of the form it belongs to, when it isn't inside it. */
  form?: string | undefined;
  /** The time a newly chosen day gets while none is set, `'09:00'`; midnight by default. */
  defaultTime?: string;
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
 * A day and a time (to the minute, on the locale's clock), both typed in one box, the day also chosen in a
 * calendar from the button at its end. The day is ui-sdk's DatePicker (its text field),
 * the time ui-sdk's time input beside it. Without children it draws all of it: the box
 * (`size`; the time named "Time"), why what is typed is refused under it, the calendar
 * (`calendarLabels`) and, with `clearable`, a Clear:
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Due</FieldLabel>
 *   <DateTimePicker value={at} onValueChange={setAt} />
 * </Field>
 * ```
 *
 * Children replace that layout, for one of one's own:
 *
 * ```tsx
 * <Field invalid={…}>
 *   <FieldLabel>Due</FieldLabel>
 *   <DateTimePicker value={at} onValueChange={setAt} locale={locale} onErrorChange={…}>
 *     <DateTimePickerGroup>
 *       <DateTimePickerInput />
 *       <DateTimePickerTime aria-label="Time" />
 *       <DateTimePickerTrigger />
 *     </DateTimePickerGroup>
 *     <DateTimePickerContent>
 *       <DateTimePickerCalendar labels={calendarLabels} />
 *       <DateTimePickerFooter>
 *         <DateTimePickerClear>Clear</DateTimePickerClear>
 *       </DateTimePickerFooter>
 *     </DateTimePickerContent>
 *   </DateTimePicker>
 * </Field>
 * ```
 *
 * The value is wall time to the minute, `'2026-11-01T09:30'`, or `null`: the caller reads
 * it in whichever zone it means (the apps: the company's). The day is typed and refused as
 * DatePicker's; a time with a part left empty is refused when the focus leaves it. A time
 * set before the day waits for it, and a day keeps the time already set. The calendar's
 * options (`min`, `max`, `unavailable`) go on the root.
 */
export function DateTimePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  defaultTime = '00:00',
  locale: given,
  name,
  form,
  size,
  calendarLabels,
  clearable,
  clearText,
  children,
  ...props
}: DateTimePickerProps) {
  const locale = useLocale(given);
  const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange);
  const [typedTime, setTypedTime] = useState<string | null>(null);
  const [timeIncomplete, setTimeIncomplete] = useState(false);
  const time = value ? timeOf(value) : typedTime;

  const context = useMemo(
    () => ({
      value,
      time,
      setTime: (next: string, details: ChangeDetails<TimeInputValueChangeReason>) => {
        setTypedTime(next);

        if (value) {
          setValue(`${dayOf(value)}T${next}`, details);
        }
      },
      setTimeIncomplete,
      locale,
    }),
    [value, setValue, time, locale],
  );

  return (
    <DateTimePickerContext value={context}>
      <PickerRoot
        mode="single"
        value={value ? dayOf(value) : null}
        defaultValue={undefined}
        // A day keeps the time already set; the clear button empties both.
        onValueChange={(day, details) =>
          setValue(typeof day === 'string' ? `${day}T${time ?? defaultTime}` : null, details)
        }
        locale={locale}
        error={timeIncomplete ? 'time-incomplete' : null}
        {...props}
      >
        {/* The moment, day and time, as the form gets it; ui-sdk's own would hold the day alone. */}
        {name ? <input type="hidden" name={name} form={form} value={value ?? ''} /> : null}
        {children ?? (
          <>
            <DateTimePickerGroup size={size}>
              <DateTimePickerInput />
              <DateTimePickerTime />
              <DateTimePickerTrigger />
            </DateTimePickerGroup>
            <DateTimePickerError />
            <DateTimePickerContent>
              <DateTimePickerCalendar labels={calendarLabels} />
              {clearable ? (
                <DateTimePickerFooter>
                  <DateTimePickerClear>{clearText}</DateTimePickerClear>
                </DateTimePickerFooter>
              ) : null}
            </DateTimePickerContent>
          </>
        )}
      </PickerRoot>
    </DateTimePickerContext>
  );
}

export type DateTimePickerGroupProps = DatePickerGroupProps;

/** The field's box: the day's text field, the time and the calendar button. */
export function DateTimePickerGroup(props: DateTimePickerGroupProps) {
  return <DatePickerGroup data-slot="date-time-picker-group" {...props} />;
}

export type DateTimePickerInputProps = DatePickerInputProps;

/** The day's text field: a Field's control (its label names it), as DatePicker's. */
export function DateTimePickerInput(props: DateTimePickerInputProps) {
  return <DatePickerInput {...props} />;
}

export type DateTimePickerTriggerProps = DatePickerTriggerProps;

/** The calendar button at the box's end, named "Choose date, 30 Oct 2026, 14:30". */
export function DateTimePickerTrigger(props: DateTimePickerTriggerProps) {
  const { value, locale } = useDateTimePicker();
  return (
    <DatePickerTrigger aria-label={chooseDateLabel(formatDateTime(value, locale))} {...props} />
  );
}

/** Why the day or the time typed is refused, under the box, outside a form's field. */
export function DateTimePickerError(props: Omit<ComponentProps<'p'>, 'children'>) {
  return <DatePickerError data-slot="date-time-picker-error" {...props} />;
}

/** The popup under the box; placement props (`align`, `side`) and `className` go to it. */
export function DateTimePickerContent(props: ComponentProps<typeof DatePickerContent>) {
  return <DatePickerContent {...props} />;
}

export type DateTimePickerCalendarProps = DatePickerCalendarProps;

/** The calendar of the popup: a day keeps the time already set, and closes it. */
export function DateTimePickerCalendar(props: DateTimePickerCalendarProps) {
  return <DatePickerCalendar data-slot="date-time-picker-calendar" {...props} />;
}

/** A row under the calendar: the clear button. */
export function DateTimePickerFooter(props: ComponentProps<'div'>) {
  return <DatePickerFooter data-slot="date-time-picker-footer" {...props} />;
}

/** Empties the picker and closes it; its text as children. */
export function DateTimePickerClear(props: ComponentProps<typeof DatePickerClear>) {
  return <DatePickerClear {...props} />;
}

export type DateTimePickerTimeProps = Omit<
  ComponentProps<typeof Headless.TimeInput>,
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'locale'
  | 'granularity'
  | 'name'
  | 'form'
  | 'children'
>;

/**
 * The time in the box after the day: hours and minutes, ui-sdk's time input, on the
 * locale's clock (`hourCycle` sets 12 or 24). Type
 * the digits (it moves on to the minutes after the hour), or step with ↑ ↓, Page Up / Down
 * and Home / End; the phone opens its number pad. The segments are named by the locale
 * ("hour", "Stunde"); the whole is "Time" unless named with `aria-label`. It sits in a Field of its own, so the
 * Field around the picker labels the day's text field, its one control.
 */
export function DateTimePickerTime({
  onBlur,
  'aria-label': label = 'Time',
  ...props
}: DateTimePickerTimeProps) {
  const { value, time, setTime, setTimeIncomplete, locale } = useDateTimePicker();
  // The day's state is the time's too: a disabled or read-only picker leaves neither editable.
  const { disabled, readOnly } = usePicker();

  return (
    <HeadlessField.Field render={withSlot('date-time-picker-time-field', 'div', undefined)}>
      <Headless.TimeInput
        aria-label={label}
        locale={locale}
        disabled={disabled}
        readOnly={readOnly}
        value={time}
        onValueChange={(next, details) => {
          // `null` while a segment is emptied: the time stays until it is whole again.
          if (next) {
            setTime(next, details);
            setTimeIncomplete(false);
          }
        }}
        onBlur={(event: FocusEvent<HTMLDivElement>) => {
          onBlur?.(event);

          if (event.currentTarget.contains(event.relatedTarget)) {
            return;
          }

          // Refused once the focus leaves it with a part empty: one of the two, or both
          // while there is a day to keep a time for.
          const parts = [...event.currentTarget.querySelectorAll('input')];
          const empty = parts.filter((part) => part.value === '').length;

          setTimeIncomplete(empty > 0 && (empty < parts.length || value !== null));
        }}
        {...props}
      >
        {({ segments }) =>
          segments.map((segment) => (
            <Headless.TimeInputSegment key={segment.key} segment={segment} />
          ))
        }
      </Headless.TimeInput>
    </HeadlessField.Field>
  );
}

/*
 * A value that is controlled when `value` is given and kept here otherwise: the moment, which
 * joins ui-sdk's day and the time input's time into one.
 */
function useControllableState<T, Details>(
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

/** `'2026-11-01T09:30'` → `'2026-11-01'`. */
function dayOf(value: string): string {
  return value.slice(0, 10);
}

/** `'2026-11-01T09:30'` → `'09:30'`. */
function timeOf(value: string): string {
  return value.slice(11, 16);
}

/**
 * `30 Oct 2026, 14:30` (the locale's medium date, the time as kept), for `'2026-10-30T14:30'`;
 * `null` for none.
 */
export function formatDateTime(value: string | null, locale: string): string | null {
  return value ? `${formatDate(dayOf(value), locale)}, ${timeOf(value)}` : null;
}
