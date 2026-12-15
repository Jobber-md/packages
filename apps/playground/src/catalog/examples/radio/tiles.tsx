'use client';

import { Field, FieldLabel } from '@jobber-space/components/field';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';

const colours = [
  { value: 'slate', label: 'Slate', swatch: '#64748b' },
  { value: 'teal', label: 'Teal', swatch: '#0d9488' },
  { value: 'amber', label: 'Amber', swatch: '#d97706' },
  { value: 'rose', label: 'Rose', swatch: '#e11d48' },
];

export default function Tiles() {
  return (
    <Field>
      <FieldLabel>Calendar colour</FieldLabel>
      <RadioGroup defaultValue="teal" className="flex-row gap-1.5">
        {colours.map((colour) => (
          // A tile holds only its swatch, so its name is its label.
          <Radio
            key={colour.value}
            value={colour.value}
            variant="tile"
            aria-label={colour.label}
            title={colour.label}
          >
            <span className="size-4 rounded-full" style={{ background: colour.swatch }} />
          </Radio>
        ))}
      </RadioGroup>
    </Field>
  );
}
