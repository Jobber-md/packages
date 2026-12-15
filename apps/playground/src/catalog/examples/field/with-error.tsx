'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldError, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';

export default function WithError() {
  const [email, setEmail] = useState('');
  const [left, setLeft] = useState(false);

  // Checked once the person leaves the input, not at every key while they type.
  const invalid = left && !/^\S+@\S+\.\S+$/.test(email);

  return (
    <Field invalid={invalid} className="w-80">
      <FieldLabel>Work email</FieldLabel>
      <Input
        type="email"
        value={email}
        onValueChange={(next) => {
          setEmail(next);
          setLeft(false);
        }}
        onBlur={() => setLeft(true)}
      />
      <FieldDescription>We send the invitation here.</FieldDescription>
      <FieldError match>Enter a full email address.</FieldError>
    </Field>
  );
}
