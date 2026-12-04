'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldErrors,
  FieldLabel,
} from '@jobber-space/components/field';
import { Switch, SwitchThumb } from '@jobber-space/components/switch';

import { useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

interface SwitchFieldProps {
  field: FieldRef<boolean>;
  label: ReactNode;
  /** Under the label: what turning it on does. */
  description?: ReactNode;
  disabled?: boolean;
}

/**
 * A setting of a form that is on or off: the words on the left, the switch on the right.
 * `<SwitchField field={form.field('notify')} label={…} description={…} />`
 */
export const SwitchField = memo(function SwitchField({
  field,
  label,
  description,
  disabled,
}: SwitchFieldProps) {
  const { name, value, errors, onValueChange } = useField(field);

  return (
    // The switch's column as wide as the switch, so the words take the rest of the row.
    <Field
      name={name}
      invalid={errors.length > 0}
      disabled={disabled}
      orientation="horizontal"
      className="[--width-field-control:max-content]"
    >
      <FieldContent>
        <FieldLabel>{label}</FieldLabel>
        {description ? <FieldDescription>{description}</FieldDescription> : null}
      </FieldContent>
      <Switch checked={value} onCheckedChange={(checked) => onValueChange(checked)}>
        <SwitchThumb />
      </Switch>
      <FieldErrors errors={errors} />
    </Field>
  );
});
