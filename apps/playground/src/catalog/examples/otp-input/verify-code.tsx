'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldError, FieldLabel } from '@jobber-space/components/field';
import { OTPInput } from '@jobber-space/components/otp-input';
import { toast } from '@jobber-space/components/toast';

// The code the invented server sent; an app asks its server instead.
const sent = '246810';

export default function VerifyCode() {
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);

  return (
    <Field invalid={wrong} className="items-center">
      <FieldLabel>Sign-in code</FieldLabel>
      <OTPInput
        maxLength={6}
        value={code}
        onValueChange={(next) => {
          setCode(next);
          // A new digit is a new try: the last one's error goes.
          setWrong(false);
        }}
        onValueCommit={(next) => {
          if (next === sent) {
            toast.success('Signed in');
          } else {
            setWrong(true);
          }
        }}
        autoComplete="one-time-code"
      />
      {wrong ? (
        <FieldError match>This code is wrong or has expired.</FieldError>
      ) : (
        <FieldDescription>We sent it to ana@example.com.</FieldDescription>
      )}
    </Field>
  );
}
