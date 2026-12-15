'use client';

import { useState } from 'react';

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from '@jobber-space/components/combobox';
import { Field, FieldLabel } from '@jobber-space/components/field';

const labels = [
  { value: 'bug', label: 'Bug' },
  { value: 'billing', label: 'Billing' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'question', label: 'Question' },
  { value: 'feature', label: 'Feature request' },
  { value: 'mobile', label: 'Mobile app' },
];

type Label = (typeof labels)[number];

export default function Several() {
  const [chosen, setChosen] = useState<string[]>(['bug', 'urgent']);

  return (
    <Field className="w-80">
      <FieldLabel>Labels</FieldLabel>
      <Combobox multiple items={labels} value={chosen} onValueChange={setChosen}>
        <ComboboxChips>
          <ComboboxValue>
            {(state) =>
              (state.value as string[]).map((id, index) => (
                <ComboboxChip
                  key={id}
                  value={id}
                  removeLabel={`Remove ${state.labels[index] ?? id}`}
                >
                  {state.labels[index]}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxInput placeholder="Add a label" />
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxEmpty>No label found.</ComboboxEmpty>
          <ComboboxList>
            {(label: Label) => (
              <ComboboxItem key={label.value} value={label.value} label={label.label}>
                {label.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
