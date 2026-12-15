'use client';

import { useState } from 'react';

import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';

const periods = [
  { value: 'monthly', label: 'Monthly', price: '€12 a month' },
  { value: 'yearly', label: 'Yearly', price: '€120 a year' },
];

export default function BillingPeriod() {
  const [period, setPeriod] = useState<string | null>('monthly');

  const chosen = periods.find((item) => item.value === period);

  return (
    <div className="flex flex-col gap-3">
      <FieldSet>
        <FieldLegend>Billing period</FieldLegend>
        <RadioGroup value={period} onValueChange={setPeriod}>
          {periods.map((item) => (
            <label key={item.value} className="flex items-center gap-2 text-md text-neutral">
              <Radio value={item.value} />
              {item.label}
            </label>
          ))}
        </RadioGroup>
      </FieldSet>
      <p className="text-sm text-neutral-muted">You pay {chosen?.price}.</p>
    </div>
  );
}
