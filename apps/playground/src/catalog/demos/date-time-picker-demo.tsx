'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  DateTimePicker,
  DateTimePickerCalendar,
  DateTimePickerClear,
  DateTimePickerContent,
  DateTimePickerError,
  DateTimePickerFooter,
  DateTimePickerGroup,
  DateTimePickerInput,
  DateTimePickerTime,
  DateTimePickerTrigger,
} from '@jobber-space/components/date-time-picker';

import { playgroundLocale } from '#/lib/locale';

import { calendarLabels } from './date-picker-demo';

/** A day and a time in one box, with the value shown under it: wall time to the minute. */
export function DateTimePickerDemo({
  size,
  defaultTime,
  limited,
  clear,
}: {
  size: 'sm' | 'md' | 'lg';
  defaultTime: boolean;
  limited: boolean;
  clear: boolean;
}) {
  const [at, setAt] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <form
      className="flex w-64 flex-col gap-1.5"
      // What a plain form submits: the picker's `name`, as ISO.
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('at') ?? ''));
      }}
    >
      <DateTimePicker
        value={at}
        onValueChange={setAt}
        name="at"
        locale={playgroundLocale}
        {...(defaultTime && { defaultTime: '09:00' })}
        {...(limited && { min: '2026-01-01', max: '2026-12-31' })}
      >
        <DateTimePickerGroup size={size}>
          <DateTimePickerInput aria-label="Opens at" />
          <DateTimePickerTime aria-label="Time" />
          <DateTimePickerTrigger />
        </DateTimePickerGroup>
        <DateTimePickerError />
        <DateTimePickerContent>
          <DateTimePickerCalendar size={size} labels={calendarLabels} />
          {clear && (
            <DateTimePickerFooter>
              <DateTimePickerClear>Clear</DateTimePickerClear>
            </DateTimePickerFooter>
          )}
        </DateTimePickerContent>
      </DateTimePicker>
      <code className="text-xs text-neutral-muted">{at ?? 'null'}</code>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" variant="outline">
          Submit
        </Button>
        <code data-submitted="" className="text-xs text-neutral-muted">
          {submitted === null ? '' : `at=${submitted}`}
        </code>
      </div>
    </form>
  );
}
