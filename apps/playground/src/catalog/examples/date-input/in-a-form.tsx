'use client';

import { Button } from '@jobber-space/components/button';
import { DateInput } from '@jobber-space/components/date-input';
import { FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { FormField } from '@jobber-space/form/form-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  startsOn: string | null;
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
      const { startsOn } = value as Values;

      return startsOn === null
        ? { issues: [{ path: ['startsOn'], message: 'Enter the first day of work.' }] }
        : { value: value as Values };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { startsOn: null },
    // An app sends the values to its server here; this one shows them.
    onSubmit: async ({ startsOn }) => {
      toast.success('Contract saved', { description: `Starts on ${startsOn}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <FormField field={form.field('startsOn')}>
        {({ value, errors, onValueChange }) => (
          <>
            <FieldLabel>First day of work</FieldLabel>
            <DateInput value={value} onValueChange={(next) => onValueChange(next)} />
            <FieldErrors errors={errors} />
          </>
        )}
      </FormField>
      <Button {...form.submit} className="self-start">
        Save contract
      </Button>
    </Form>
  );
}
