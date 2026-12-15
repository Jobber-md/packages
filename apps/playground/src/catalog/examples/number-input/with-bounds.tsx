'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { NumberInput } from '@jobber-space/components/number-input';

export default function WithBounds() {
  const [seats, setSeats] = useState<number | null>(5);

  return (
    <Field className="w-48">
      <FieldLabel>Seats</FieldLabel>
      <NumberInput value={seats} onValueChange={setSeats} min={1} max={50} />
      <FieldDescription>From 1 to 50.</FieldDescription>
    </Field>
  );
}
