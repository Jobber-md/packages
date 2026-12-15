'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldError, FieldLabel } from '@jobber-space/components/field';
import { PhoneInput } from '@jobber-space/components/phone-input';

export default function WithCountry() {
  const [phone, setPhone] = useState('');
  const [invalid, setInvalid] = useState(false);

  return (
    <Field invalid={invalid} className="w-80">
      <FieldLabel>Phone</FieldLabel>
      <PhoneInput
        value={phone}
        onValueChange={setPhone}
        onInvalidChange={setInvalid}
        defaultCountry="MD"
        suggested={['RO', 'UA']}
      />
      <FieldDescription>We call this number if the shift changes.</FieldDescription>
      {invalid ? <FieldError match>No number like this in its country.</FieldError> : null}
    </Field>
  );
}
