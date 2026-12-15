'use client';

import { useState } from 'react';

import { formatDate, todayDate } from '@jobber-space/components/date';
import { DatePicker } from '@jobber-space/components/date-picker';
import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { useLocale } from '@jobber-space/components/locale';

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
