'use client';

import { Field, FieldLabel } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Input } from '@jobber-space/components/input';

export default function Address() {
  return (
    <FieldSet className="w-80">
      <FieldLegend>Delivery address</FieldLegend>
      <Field>
        <FieldLabel>Street</FieldLabel>
        <Input autoComplete="shipping street-address" defaultValue="12 Mill Lane" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field>
          <FieldLabel>City</FieldLabel>
          <Input autoComplete="shipping address-level2" defaultValue="Chișinău" />
        </Field>
        <Field>
          <FieldLabel>Postal code</FieldLabel>
          <Input autoComplete="shipping postal-code" defaultValue="MD-2001" />
        </Field>
      </div>
    </FieldSet>
  );
}
