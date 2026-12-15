'use client';

import { useState } from 'react';

import { DatePicker, formatDate } from '@jobber-space/components/date-picker';
import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { useLocale } from '@jobber-space/components/locale';

/** Today as an ISO date: `'2026-12-14'`. */
function todayDate() {
  const date = new Date();

  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
}

export default function DueDate() {
  const locale = useLocale();
  const [due, setDue] = useState<string | null>(null);
  // Read once: the earliest day doesn't move while the page is open.
  const [today] = useState(todayDate);

  return (
    <Field className="w-56">
      <FieldLabel>Due date</FieldLabel>
      {/* A task may have no due date, so Clear empties it again. */}
      <DatePicker value={due} onValueChange={setDue} min={today} clearable />
      <FieldDescription>
        {due ? `Due on ${formatDate(due, locale)}.` : 'No due date.'}
      </FieldDescription>
    </Field>
  );
}
