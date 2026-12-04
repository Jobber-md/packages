'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import type { CalendarLabels } from '@jobber-space/components/calendar';
import {
  DatePicker,
  DatePickerCalendar,
  DatePickerClear,
  DatePickerContent,
  DatePickerError,
  DatePickerFooter,
  DatePickerGroup,
  DatePickerInput,
  DatePickerTrigger,
} from '@jobber-space/components/date-picker';

import { playgroundLocale } from '#/lib/locale';

/** The calendar's accessible names: an app's come from its texts (useCalendarLabels). */
export const calendarLabels: CalendarLabels = {
  previous: 'Previous month',
  next: 'Next month',
  month: 'Month',
  year: 'Year',
};

/**
 * A date picker with its value shown under it: the locale is the playground's, the
 * value ISO or `null`.
 */
export function DatePickerDemo({
  size,
  limited,
  clear,
}: {
  size: 'sm' | 'md' | 'lg';
  limited: boolean;
  clear: boolean;
}) {
  const [day, setDay] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <form
      className="flex w-56 flex-col gap-1.5"
      // What a plain form submits: the picker's `name`, as ISO.
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('due') ?? ''));
      }}
    >
      <DatePicker
        value={day}
        onValueChange={setDay}
        name="due"
        locale={playgroundLocale}
        {...(limited && { min: '2026-01-01', max: '2026-12-31' })}
      >
        <DatePickerGroup size={size}>
          <DatePickerInput aria-label="Due date" />
          <DatePickerTrigger />
        </DatePickerGroup>
        <DatePickerError />
        <DatePickerContent>
          <DatePickerCalendar size={size} labels={calendarLabels} />
          {clear && (
            <DatePickerFooter>
              <DatePickerClear>Clear</DatePickerClear>
            </DatePickerFooter>
          )}
        </DatePickerContent>
      </DatePicker>
      <code className="text-xs text-neutral-muted">{day ?? 'null'}</code>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" variant="outline">
          Submit
        </Button>
        <code data-submitted="" className="text-xs text-neutral-muted">
          {submitted === null ? '' : `due=${submitted}`}
        </code>
      </div>
    </form>
  );
}
