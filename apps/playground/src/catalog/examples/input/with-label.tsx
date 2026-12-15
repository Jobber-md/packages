'use client';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';

export default function WithLabel() {
  return (
    <Field className="w-80">
      <FieldLabel>Work email</FieldLabel>
      <Input type="email" autoComplete="email" placeholder="ana@example.com" />
      <FieldDescription>We send the invitation here.</FieldDescription>
    </Field>
  );
}
