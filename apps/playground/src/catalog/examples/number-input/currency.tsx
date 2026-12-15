'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { NumberInput } from '@jobber-space/components/number-input';

export default function Currency() {
  const [price, setPrice] = useState<number | null>(0.25);

  return (
    <Field className="w-48">
      <FieldLabel>Price per minute</FieldLabel>
      <NumberInput
        value={price}
        onValueChange={setPrice}
        min={0}
        step={0.05}
        format={{ style: 'currency', currency: 'EUR' }}
      />
      <FieldDescription>Kept as {price ?? 'nothing'}.</FieldDescription>
    </Field>
  );
}
