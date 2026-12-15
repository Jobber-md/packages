'use client';

import { useState } from 'react';

import { DateTimePicker, formatDateTime } from '@jobber-space/components/date-time-picker';
import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { useLocale } from '@jobber-space/components/locale';

export default function Meeting() {
  const locale = useLocale();
  const [at, setAt] = useState<string | null>(null);

  return (
    <Field className="w-72">
      <FieldLabel>Call with Ana Rusu</FieldLabel>
      {/* A day chosen first gets the start of the working day, not midnight. */}
      <DateTimePicker value={at} onValueChange={setAt} defaultTime="09:00" />
      <FieldDescription>
        {at ? `Booked for ${formatDateTime(at, locale)}.` : 'Choose a day and a time.'}
      </FieldDescription>
    </Field>
  );
}
