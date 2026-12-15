'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';

// The address a name gives: lower case, its words joined by dashes.
function addressOf(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function Controlled() {
  const [name, setName] = useState('Northwind Support');

  return (
    <Field className="w-80">
      <FieldLabel>Workspace name</FieldLabel>
      <Input value={name} onValueChange={setName} />
      <FieldDescription>Its address: example.com/{addressOf(name) || '…'}</FieldDescription>
    </Field>
  );
}
