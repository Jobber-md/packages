'use client';

import { memo, useId } from 'react';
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
import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';

import { FormField } from '../form-field.js';
import { useControlIssue, useControlResets } from '../use-form.js';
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
  /** The format to type as a screen reader hears it: "For example 31.12.2026" by default. */
  exampleText?: (example: string) => string;
  /**
   * The calendar button's name for a screen reader, from the chosen day (`null` for none):
   * "Choose date, Friday, 30 October 2026" by default. The field's label is read after it.
   */
  chooseText?: (date: string | null) => string;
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
  exampleText,
  chooseText,
}: DateFieldProps) {
  const refuse = useControlIssue(field);
  const resets = useControlResets(field);
  const labelId = useId();
  const triggerId = useId();

  return (
    <FormField field={field} disabled={disabled}>
      {({ value, errors, onValueChange }) => (
        <>
          <FieldLabel id={labelId}>{label}</FieldLabel>
          <DatePicker
            // A day typed half is no value, so a reset empties it with a new picker.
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
          >
            <DatePickerGroup>
              <DatePickerInput />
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
          </DatePicker>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
});
