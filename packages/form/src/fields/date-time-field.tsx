'use client';

import { memo, useId } from 'react';
import type { ReactNode } from 'react';

import { CalendarMonths } from '@jobber-space/components/calendar';
import type { CalendarLabels } from '@jobber-space/components/calendar';
import {
  DatePickerClear,
  DatePickerContent,
  DatePickerFooter,
  DatePickerGroup,
  DatePickerInput,
  DatePickerTrigger,
} from '@jobber-space/components/date-picker';
import type { DateErrorText } from '@jobber-space/components/date-picker';
import { DateTimePicker, DateTimePickerTime } from '@jobber-space/components/date-time-picker';
import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';

import { FormField } from '../form-field.js';
import { useControlIssue, useControlResets } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

interface DateTimeFieldProps {
  /**
   * Wall time to the minute, `'2026-11-01T09:30'`, or `null`: the app reads it in the zone it
   * means (a company's) and turns it into an instant where it sends it.
   */
  field: FieldRef<string | null>;
  label: ReactNode;
  /** The language of the format to type and of the calendar (`en-GB`); the page's `lang` by default. */
  locale?: string;
  description?: ReactNode;
  /** The earliest and the latest day to choose, `'2026-01-01'`. */
  min?: string;
  max?: string;
  /** The time a newly chosen day gets while none is set, `'09:00'`; midnight by default. */
  defaultTime?: string;
  /** Said to assistive technology and marked by the Field; without it the calendar can clear it. */
  required?: boolean;
  disabled?: boolean;
  /** The time's name: "Time" by default. */
  timeLabel?: string;
  calendarLabels?: Partial<CalendarLabels>;
  /** The calendar's button that empties an optional moment: "Clear" by default. */
  clearLabel?: string;
  /** Why a typed day is refused: the picker's English by default. */
  errorText?: DateErrorText;
  /** The format to type as a screen reader hears it: "For example 31.12.2026" by default. */
  exampleText?: (example: string) => string;
  /**
   * The calendar button's name for a screen reader, from the chosen day (`null` for none):
   * "Choose date, Friday, 30 October 2026" by default. The field's label is read after it.
   */
  chooseText?: (date: string | null) => string;
}

/**
 * A day and a time of a form, both typed in one box, the day also chosen in a calendar:
 * `<DateTimeField field={form.field('startsAt')} label={…} locale={locale} />`. What can't
 * be taken (a day typed half, a time with a part empty) shows its reason under the field
 * and holds the submit.
 */
export const DateTimeField = memo(function DateTimeField({
  field,
  label,
  locale,
  description,
  min,
  max,
  defaultTime,
  required,
  disabled,
  timeLabel = 'Time',
  calendarLabels,
  clearLabel = 'Clear',
  errorText,
  exampleText,
  chooseText,
}: DateTimeFieldProps) {
  const refuse = useControlIssue(field);
  const resets = useControlResets(field);
  const labelId = useId();
  const triggerId = useId();

  return (
    <FormField field={field} disabled={disabled}>
      {({ value, errors, onValueChange }) => (
        <>
          <FieldLabel id={labelId}>{label}</FieldLabel>
          <DateTimePicker
            // A time typed before any day is no value, so a reset empties it with a new picker.
            key={resets}
            value={value}
            onValueChange={(next) => onValueChange(next)}
            required={required}
            locale={locale}
            min={min}
            max={max}
            disabled={disabled}
            errorText={errorText}
            exampleText={exampleText}
            chooseText={chooseText}
            onErrorChange={(message) => refuse(message === null ? undefined : { message })}
            {...(defaultTime !== undefined && { defaultTime })}
          >
            <DatePickerGroup>
              <DatePickerInput />
              <DateTimePickerTime aria-label={timeLabel} />
              {/* Its own name, then the field's: a form's several calendar buttons sound apart. */}
              <DatePickerTrigger id={triggerId} aria-labelledby={`${triggerId} ${labelId}`} />
            </DatePickerGroup>
            <DatePickerContent aria-labelledby={labelId}>
              <CalendarMonths labels={calendarLabels} />
              {required ? null : (
                <DatePickerFooter>
                  <DatePickerClear>{clearLabel}</DatePickerClear>
                </DatePickerFooter>
              )}
            </DatePickerContent>
          </DateTimePicker>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
});
