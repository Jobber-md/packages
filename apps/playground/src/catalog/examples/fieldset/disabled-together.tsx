'use client';

import { useState } from 'react';

import { Checkbox } from '@jobber-space/components/checkbox';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Input } from '@jobber-space/components/input';

export default function DisabledTogether() {
  const [same, setSame] = useState(true);

  return (
    <div className="flex w-80 flex-col gap-4">
      <Field>
        {/* The Field's label names the box, and pressing it ticks the box too. */}
        <div className="flex items-center gap-2">
          <Checkbox checked={same} onCheckedChange={(checked) => setSame(checked === true)} />
          <FieldLabel>Bill to the delivery address</FieldLabel>
        </div>
      </Field>
      {/* One `disabled` on the set disables every control in it. */}
      <FieldSet disabled={same}>
        <FieldLegend>Billing address</FieldLegend>
        <Field>
          <FieldLabel>Street</FieldLabel>
          <Input autoComplete="billing street-address" />
        </Field>
        <Field>
          <FieldLabel>City</FieldLabel>
          <Input autoComplete="billing address-level2" />
        </Field>
      </FieldSet>
    </div>
  );
}
