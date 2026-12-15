'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { Textarea } from '@jobber-space/components/textarea';

const limit = 500;

export default function WithLabel() {
  const [notes, setNotes] = useState('');

  return (
    <Field className="w-80">
      <FieldLabel>Reviewer notes</FieldLabel>
      <Textarea
        value={notes}
        onValueChange={setNotes}
        maxLength={limit}
        placeholder="What the operator should do differently"
      />
      <FieldDescription>
        {notes.length} of {limit} characters
      </FieldDescription>
    </Field>
  );
}
