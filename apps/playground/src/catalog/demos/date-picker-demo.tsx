'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import type { CalendarLabels } from '@jobber-space/components/calendar';
import { DatePicker } from '@jobber-space/components/date-picker';
import type { DatePickerSize } from '@jobber-space/components/date-picker';
import { Field, FieldLabel } from '@jobber-space/components/field';

import { playgroundLocale } from '#/lib/locale';

/** The calendar's accessible names, as an app in another language would pass its own. */
export const calendarLabels: CalendarLabels = {
  previous: 'Previous month',
  next: 'Next month',
  month: 'Month',
  year: 'Year',
};

/**
 * A date picker as it draws itself, in a Field with its value shown under it: the locale is
 * the playground's, the value ISO or `null`.
 */
export function DatePickerDemo({
  size,
  limited,
  clear,
}: {
  size: DatePickerSize | undefined;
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

        const value = new FormData(event.currentTarget).get('due');

        // A field of text, never a file: anything else is nothing sent.
        setSubmitted(typeof value === 'string' ? value : '');
      }}
    >
      <Field>
        <FieldLabel>Due date</FieldLabel>
        <DatePicker
          value={day}
          onValueChange={setDay}
          name="due"
          locale={playgroundLocale}
          size={size}
          clearable={clear}
          {...(limited && { min: '2026-01-01', max: '2026-12-31' })}
        />
      </Field>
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
