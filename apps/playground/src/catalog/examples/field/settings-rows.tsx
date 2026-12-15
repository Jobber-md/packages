'use client';

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import { Switch } from '@jobber-space/components/switch';

export default function SettingsRows() {
  return (
    <FieldGroup className="w-full max-w-2xl">
      <Field orientation="responsive">
        <FieldContent>
          <FieldLabel>Display name</FieldLabel>
          <FieldDescription>Shown to clients in emails.</FieldDescription>
        </FieldContent>
        <Input defaultValue="Ana Rusu" />
      </Field>
      <FieldSeparator />
      <Field orientation="responsive">
        <FieldContent>
          <FieldLabel>Weekly summary</FieldLabel>
          <FieldDescription>An email every Monday with last week's calls.</FieldDescription>
        </FieldContent>
        <Switch defaultChecked />
      </Field>
    </FieldGroup>
  );
}
