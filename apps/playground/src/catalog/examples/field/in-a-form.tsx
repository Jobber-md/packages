'use client';

import { Button } from '@jobber-space/components/button';
import { Field, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { TimeInput } from '@jobber-space/components/time-input';
import { toast } from '@jobber-space/components/toast';
import { useFieldRoot } from '@jobber-space/form/field-root';
import { useField, useForm, useFormStore } from '@jobber-space/form/use-form';
import type { FieldRef } from '@jobber-space/form/use-form';

interface Values {
  /** A time of day, `'09:30'`, or `null` until every part is typed. */
  starts: string | null;
  ends: string | null;
}

/*
 * A Standard Schema written by hand, so the example needs no schema library; an app gives its
 * zod, valibot or arktype schema in its place.
 */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'example',
    types: undefined as { input: Values; output: Values } | undefined,
    validate(value: unknown) {
      const { starts, ends } = value as Values;

      const issues = [
        starts === null && { path: ['starts'], message: 'Enter when the shift starts.' },
        (ends === null || (starts !== null && ends <= starts)) && {
          path: ['ends'],
          message: 'Enter a time after the start.',
        },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

/*
 * A field the form package doesn't ship, written once: the Field takes the form's errors and
 * where the field stands, and its blur once the focus has left all of the time's parts.
 */
function TimeField({ field, label }: { field: FieldRef<string | null>; label: string }) {
  const { name, value, errors, onValueChange, ...status } = useField(field);
  const root = useFieldRoot(status);

  return (
    <Field {...root} name={name} invalid={errors.length > 0}>
      <FieldLabel>{label}</FieldLabel>
      <TimeInput value={value} onValueChange={(next) => onValueChange(next)} />
      <FieldErrors errors={errors} />
    </Field>
  );
}

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { starts: '09:00', ends: null },
    onSubmit: async (values) => {
      // An app sends the values to its server here.
      toast.success('Shift saved', { description: `${values.starts} to ${values.ends}` });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <div className="grid grid-cols-2 gap-4">
        <TimeField field={form.field('starts')} label="Starts" />
        <TimeField field={form.field('ends')} label="Ends" />
      </div>
      <Button {...form.submit} disabled={pending} className="self-start">
        Save shift
      </Button>
    </Form>
  );
}
