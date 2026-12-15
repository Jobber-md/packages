'use client';

import { useState } from 'react';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@jobber-space/components/combobox';
import { Field, FieldLabel } from '@jobber-space/components/field';

const people = [
  { value: 'u-101', label: 'Ana Rusu' },
  { value: 'u-102', label: 'Ion Ciobanu' },
  { value: 'u-103', label: 'Maria Lungu' },
  { value: 'u-104', label: 'Victor Popa' },
  { value: 'u-105', label: 'Elena Sârbu' },
  { value: 'u-106', label: 'Andrei Munteanu' },
  { value: 'u-107', label: 'Cristina Rotaru' },
];

type Person = (typeof people)[number];

export default function Assignee() {
  // The value is the person's id; the input shows their name, from the root's items.
  const [assignee, setAssignee] = useState<string | null>('u-103');

  return (
    <Field className="w-72">
      <FieldLabel>Assignee</FieldLabel>
      <Combobox items={people} value={assignee} onValueChange={setAssignee}>
        <ComboboxInput placeholder="Search people" showClear clearLabel="Clear assignee" />
        <ComboboxContent>
          <ComboboxEmpty>No one found.</ComboboxEmpty>
          <ComboboxList>
            {(person: Person) => (
              <ComboboxItem key={person.value} value={person.value} label={person.label}>
                {person.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
