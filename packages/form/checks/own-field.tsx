import type { StandardSchemaV1 } from '@standard-schema/spec';
import type { ReactNode } from 'react';

import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { NumberInput } from '@jobber-space/components/number-input';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import { FormField } from '@jobber-space/form/form-field';
import { useControlIssue, useControlRefused, useForm } from '@jobber-space/form/use-form';
import type { FieldRef } from '@jobber-space/form/use-form';

// The README's fields of an app's own ("A field of your own"), as they are written there: a
// type check alone, so a change to the hooks or the components that breaks them shows here.

interface Values {
  contact: 'phone' | 'email' | null;
  port: number;
  limit: number | null;
}

declare const schema: StandardSchemaV1<Values>;

const contacts = [
  { value: 'phone', label: 'By phone' },
  { value: 'email', label: 'By email' },
] as const;

interface RadioFieldProps<V extends string> {
  field: FieldRef<V | null>;
  label: ReactNode;
  options: readonly { value: NoInfer<V>; label: string }[];
  description?: ReactNode;
}

function RadioField<V extends string>({ field, label, options, description }: RadioFieldProps<V>) {
  return (
    <FormField field={field}>
      {({ value, errors, onValueChange }) => (
        <>
          <FieldLabel>{label}</FieldLabel>
          <RadioGroup value={value} onValueChange={(next) => onValueChange(next as V | null)}>
            {options.map((option) => (
              <label key={option.value}>
                <Radio value={option.value} />
                {option.label}
              </label>
            ))}
          </RadioGroup>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
}

/** A port, written with no group separator: 5060, not 5,060. */
function PortField({ field, label }: { field: FieldRef<number>; label: ReactNode }) {
  const refuse = useControlIssue(field);
  const erased = useControlRefused(field);

  return (
    <FormField field={field}>
      {({ value, errors, onValueChange }) => (
        <>
          <FieldLabel>{label}</FieldLabel>
          <NumberInput
            value={erased ? null : value}
            onValueChange={(next) => {
              refuse(next === null ? { message: 'Enter a port.' } : undefined);

              if (next !== null) {
                onValueChange(next);
              }
            }}
            min={1}
            max={65535}
            format={{ useGrouping: false }}
          />
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
}

export function OwnFields() {
  const form = useForm(schema, { defaults: {} as Values, onSubmit: async () => undefined });

  return (
    <>
      <RadioField
        field={form.field('contact')}
        label="How should we reach you?"
        options={contacts}
      />
      <RadioField
        field={form.field('contact')}
        label="How should we reach you?"
        // @ts-expect-error An option the path doesn't take.
        options={[{ value: 'fax', label: 'By fax' }]}
      />
      <PortField field={form.field('port')} label="Port" />
      {/* @ts-expect-error The field takes a number that must be there, not one with a none. */}
      <PortField field={form.field('limit')} label="Limit" />
      {/* The Field's other props are its own. */}
      <FormField field={form.field('limit')} orientation="responsive" disabled>
        {({ value }) => value?.toFixed()}
      </FormField>
      {/* @ts-expect-error The name is the path's, not the caller's. */}
      <FormField field={form.field('limit')} name="limit">
        {() => null}
      </FormField>
      {/* @ts-expect-error The root's blur is how the form learns that the field was left. */}
      <FormField field={form.field('limit')} onBlur={() => undefined}>
        {() => null}
      </FormField>
    </>
  );
}
