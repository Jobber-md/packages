'use client';

import { useState } from 'react';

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

  return (
    <div className="flex w-64 flex-col gap-1.5">
      <DateTimePicker
        value={at}
        onValueChange={setAt}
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
    </div>
  );
}
