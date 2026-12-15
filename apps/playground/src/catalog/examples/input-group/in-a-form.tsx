'use client';

import { Button } from '@jobber-space/components/button';
import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@jobber-space/components/input-group';
import { toast } from '@jobber-space/components/toast';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  address: string;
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
      const values = value as Values;

      return /^[a-z0-9-]{3,}$/.test(values.address)
        ? { value: values }
        : {
            issues: [
              { path: ['address'], message: 'Use 3 or more lowercase letters, digits or dashes.' },
            ],
          };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { address: 'northwind' },
    onSubmit: async (values) => {
      // An app sends the values to its server here.
      toast.success('Address saved', { description: `example.com/${values.address}` });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      {/* The form has no field of its own for a group: the Field around it is written here. */}
      <form.Field name="address">
        {(address) => (
          <Field name={address.name} invalid={address.errors.length > 0}>
            <FieldLabel>Workspace address</FieldLabel>
            <InputGroup>
              <InputGroupAddon>example.com/</InputGroupAddon>
              <InputGroupInput
                value={address.value}
                onValueChange={address.onValueChange}
                onBlur={address.onBlur}
                autoComplete="off"
              />
            </InputGroup>
            <FieldDescription>Where the team signs in.</FieldDescription>
            <FieldErrors errors={address.errors} />
          </Field>
        )}
      </form.Field>
      <Button {...form.submit} disabled={pending} className="self-start">
        Save
      </Button>
    </Form>
  );
}
