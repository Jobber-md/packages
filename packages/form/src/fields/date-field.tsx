'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { CalendarMonths } from '@jobber-space/components/calendar';
import type { CalendarLabels } from '@jobber-space/components/calendar';
import {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerFooter,
  DatePickerGroup,
  DatePickerInput,
  DatePickerTrigger,
} from '@jobber-space/components/date-picker';
import type { DateErrorText } from '@jobber-space/components/date-picker';
import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';

import { useFieldRoot } from '../field-root.js';
import { useControlIssue, useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

interface DateFieldProps {
  /** A day, `'2026-11-01'`, or `null` for none. */
  field: FieldRef<string | null>;
  label: ReactNode;
  /** The language of the format to type and of the calendar (`en-GB`); the page's `lang` by default. */
  locale?: string;
  description?: ReactNode;
  /** The earliest and the latest day to choose, `'2026-01-01'`. */
  min?: string;
  max?: string;
  /** Said to assistive technology and marked by the Field; without it the calendar can clear the day. */
  required?: boolean;
  disabled?: boolean;
  /** The calendar's buttons and selects: English by default. */
  calendarLabels?: Partial<CalendarLabels>;
  /** The calendar's button that empties an optional day: "Clear" by default. */
  clearLabel?: string;
  /** Why a typed day is refused: the picker's English by default. */
  errorText?: DateErrorText;
}

/**
 * A day of a form, typed in the app's format or chosen in a calendar:
 * `<DateField field={form.field('startsOn')} label={…} locale={locale} />`. A day typed
 * half, that doesn't exist or is out of `min`/`max` shows its reason under the field and
 * holds the submit, the form's value staying as it was.
 */
export const DateField = memo(function DateField({
  field,
  label,
  locale,
  description,
  min,
  max,
  required,
  disabled,
  calendarLabels,
  clearLabel = 'Clear',
  errorText,
}: DateFieldProps) {
  const { name, value, errors, onValueChange, ...status } = useField(field);
  const root = useFieldRoot(status);
  const refuse = useControlIssue(field);

  return (
    <Field {...root} name={name} invalid={errors.length > 0} disabled={disabled}>
      <FieldLabel>{label}</FieldLabel>
      <DatePicker
        value={value}
        onValueChange={(next) => onValueChange(next)}
        required={required}
        locale={locale}
        min={min}
        max={max}
        disabled={disabled}
        errorText={errorText}
        onErrorChange={(message) => refuse(message === null ? undefined : { message })}
      >
        <DatePickerGroup>
          <DatePickerInput />
          <DatePickerTrigger />
        </DatePickerGroup>
        <DatePickerContent>
          <CalendarMonths labels={calendarLabels} />
          {required ? null : (
            <DatePickerFooter>
              <DatePickerClear>{clearLabel}</DatePickerClear>
            </DatePickerFooter>
          )}
        </DatePickerContent>
      </DatePicker>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
});
