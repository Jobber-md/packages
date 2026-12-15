'use client';

import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';

const options = [
  { value: 'standard', label: 'Standard, 3 to 5 days' },
  { value: 'express', label: 'Express, next day' },
  // No store has the order in stock: the option shows, but it can't be chosen.
  { value: 'pickup', label: 'Pick up in store', disabled: true },
];

export default function Delivery() {
  return (
    <FieldSet>
      <FieldLegend>Delivery</FieldLegend>
      <RadioGroup name="delivery" defaultValue="standard">
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 text-md text-neutral">
            <Radio value={option.value} disabled={option.disabled} />
            {option.label}
          </label>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
