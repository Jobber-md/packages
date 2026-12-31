'use client';

import type { ChangeDetails } from '@ui-sdk/core';
import { useFieldControl } from '@ui-sdk/react/field';
import * as HeadlessField from '@ui-sdk/react/field';
import { mergeProps, usePart, usePrimitive } from '@ui-sdk/react/primitive';
import * as Headless from '@ui-sdk/react/time-input';
import type { TimeInputValueChangeReason } from '@ui-sdk/react/time-input';
import type { ComponentProps, ReactNode } from 'react';

import { CalendarMonths } from '#/components/calendar/calendar.js';
import {
  DatePickerClear,
  DatePickerContent,
  DatePickerError,
  DatePickerFooter,
  DatePickerGroup,
  DatePickerInput,
  DatePickerTrigger,
  PickerRoot,
} from '#/components/date-picker/date-picker.js';
import type {
  DatePickerValueDetails,
  PickerLayoutProps,
  PickerOptions,
} from '#/components/date-picker/date-picker.js';
import { formatDate } from '#/date/date.js';
import { useLocale } from '#/locale/locale.js';
import { splitLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';

import { dateTimePicker, dayOf, timeOf } from './date-time-picker.primitive.js';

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
 * Children replace that layout, for one of one's own: DatePicker's parts, and the time beside
 * the day's field:
 *
 * ```tsx
 * <Field invalid={…}>
 *   <FieldLabel>Due</FieldLabel>
 *   <DateTimePicker value={at} onValueChange={setAt} locale={locale} onErrorChange={…}>
 *     <DatePickerGroup>
 *       <DatePickerInput />
 *       <DateTimePickerTime aria-label="Time" />
 *       <DatePickerTrigger />
 *     </DatePickerGroup>
 *     <DatePickerContent>
 *       <CalendarMonths labels={calendarLabels} />
 *       <DatePickerFooter>
 *         <DatePickerClear>Clear</DatePickerClear>
 *       </DatePickerFooter>
 *     </DatePickerContent>
 *   </DateTimePicker>
 * </Field>
 * ```
 *
 * The value is wall time to the minute, `'2026-11-01T09:30'`, or `null`: the caller reads
 * it in whichever zone it means (the apps: the company's). The day is typed and refused as
 * DatePicker's; a time with a part left empty is refused on Enter or when the focus leaves
 * it, and the value keeps the time it had. A time set before the day waits for it, a day
 * keeps the time already set and fills in none with a part empty, and Clear empties both.
 * The calendar's options (`min`, `max`, `unavailable`) go on the root.
 */
export function DateTimePicker({
  value,
  defaultValue = null,
  onValueChange,
  defaultTime = '00:00',
  locale: given,
  name,
  form,
  calendarLabels,
  clearable,
  clearText,
  children,
  ...others
}: DateTimePickerProps) {
  const [look, props] = splitLook('date-picker-group', others);
  const locale = useLocale(given);
  const inField = useFieldControl();
  const handle = usePrimitive(dateTimePicker, {
    value,
    defaultValue,
    onValueChange,
    defaultTime,
    locale,
    disabled: props.disabled || inField?.disabled,
    readOnly: props.readOnly,
  });

  const layout = children ?? (
    <>
      <DatePickerGroup {...look}>
        <DatePickerInput />
        <DateTimePickerTime />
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
  );

  return usePart(
    handle,
    'root',
    {},
    {
      render: (root, state) => (
        <PickerRoot
          {...mergeProps(root, props)}
          mode="single"
          value={state.day}
          defaultValue={undefined}
          onValueChange={(day, details) => handle.api.dayChanged(day, details)}
          onClear={() => handle.api.cleared()}
          locale={locale}
          error={state.timeIncomplete ? 'time-incomplete' : null}
        >
          {/* The moment, day and time, as the form gets it; ui-sdk's own would hold the day alone. */}
          {name ? <input type="hidden" name={name} form={form} value={state.value ?? ''} /> : null}
          {layout}
        </PickerRoot>
      ),
    },
  );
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
 * locale's clock (`hourCycle` sets 12 or 24). Type the digits (it moves on to the minutes
 * after the hour), or step with ↑ ↓, Page Up / Down and Home / End; the phone opens its
 * number pad. The segments are named by the locale ("hour", "Stunde"); the whole is "Time"
 * unless named with `aria-label`. It sits in a Field of its own, so the Field around the
 * picker labels the day's text field, its one control.
 */
export function DateTimePickerTime({
  'aria-label': label = 'Time',
  ...props
}: DateTimePickerTimeProps) {
  const time = usePart(
    dateTimePicker,
    'time',
    {},
    {
      render: (attrs, state) => (
        <Headless.TimeInput
          key={state.inputKey}
          {...mergeProps(attrs, props)}
          aria-label={label}
          {...defined({ locale: state.locale })}
          disabled={state.disabled}
          readOnly={state.readOnly}
          value={state.time}
          onValueChange={(next, details) => state.setTime(next, details)}
        >
          {({ segments }) =>
            segments.map((segment) => (
              <Headless.TimeInputSegment key={segment.key} segment={segment} />
            ))
          }
        </Headless.TimeInput>
      ),
    },
  );

  return (
    <HeadlessField.Field render={withSlot('date-time-picker-time-field', 'div', undefined)}>
      {time}
    </HeadlessField.Field>
  );
}

/**
 * `30 Oct 2026, 14:30` (the locale's medium date, the time as kept), for `'2026-10-30T14:30'`;
 * `null` for none.
 */
export function formatDateTime(value: string | null, locale: string): string | null {
  return value ? `${formatDate(dayOf(value), locale)}, ${timeOf(value)}` : null;
}
