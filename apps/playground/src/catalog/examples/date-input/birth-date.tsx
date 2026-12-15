'use client';

import { useState } from 'react';

import { DateInput } from '@jobber-space/components/date-input';
import { formatDate } from '@jobber-space/components/date-picker';
import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { useLocale } from '@jobber-space/components/locale';

export default function BirthDate() {
  const locale = useLocale();
  const [born, setBorn] = useState<string | null>(null);

  return (
    <div className="flex w-56 flex-col gap-2">
      <Field>
        <FieldLabel>Date of birth</FieldLabel>
        <DateInput value={born} onValueChange={setBorn} min="1900-01-01" />
        <FieldDescription>As on your ID card.</FieldDescription>
      </Field>
      <p className="text-sm text-neutral-muted">
        {born ? `Born on ${formatDate(born, locale)}.` : 'Not filled in yet.'}
      </p>
    </div>
  );
}
