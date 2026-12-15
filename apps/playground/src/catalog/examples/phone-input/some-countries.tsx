'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { PhoneInput } from '@jobber-space/components/phone-input';

// The countries the call centre has lines in: no other is offered.
const served = ['MD', 'RO', 'UA'];

export default function SomeCountries() {
  const [phone, setPhone] = useState('+40712345678');

  return (
    <Field className="w-80">
      <FieldLabel>Client's phone</FieldLabel>
      <PhoneInput value={phone} onValueChange={setPhone} countries={served} defaultCountry="MD" />
      <FieldDescription>We call Moldova, Romania and Ukraine.</FieldDescription>
    </Field>
  );
}
