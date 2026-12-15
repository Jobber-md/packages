'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { TimeInput } from '@jobber-space/components/time-input';

export default function Reminder() {
  const [at, setAt] = useState<string | null>('08:30');

  return (
    <Field className="w-56">
      <FieldLabel>Daily summary at</FieldLabel>
      <TimeInput value={at} onValueChange={setAt} />
      <FieldDescription>
        {at ? `Sent every morning at ${at}, your time.` : 'Enter a time to get the summary.'}
      </FieldDescription>
    </Field>
  );
}
