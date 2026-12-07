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

import { useFieldRoot } from '../field-root.js';
import { useField } from '../use-form.js';
import type { FieldRef, Writes } from '../use-form.js';

interface SwitchFieldProps<V extends boolean | undefined> {
  /** On or off, or `boolean | undefined` for one with a default in the schema: unset is off. */
  field: FieldRef<V> & Writes<V, boolean>;
  label: ReactNode;
  /** Under the label: what turning it on does. */
  description?: ReactNode;
  disabled?: boolean;
}

/**
 * A setting of a form that is on or off: the words on the left, the switch on the right.
 * `<SwitchField field={form.field('notify')} label={…} description={…} />`
 */
function SwitchFieldOf<V extends boolean | undefined>({
  field,
  label,
  description,
  disabled,
}: SwitchFieldProps<V>) {
  const { name, value, errors, onValueChange, ...status } = useField<V>(field);
  const root = useFieldRoot(status);

  return (
    // The switch's column as wide as the switch, so the words take the rest of the row.
    <Field
      {...root}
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
      <Switch checked={value ?? false} onCheckedChange={(checked) => onValueChange(checked as V)}>
        <SwitchThumb />
      </Switch>
      <FieldErrors errors={errors} />
    </Field>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const SwitchField = memo(SwitchFieldOf) as typeof SwitchFieldOf;
