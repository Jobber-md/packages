'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  email: string;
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

      return /^\S+@\S+\.\S+$/.test(values.email)
        ? { value: values }
        : { issues: [{ path: ['email'], message: 'Enter a full email address.' }] };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { email: '' },
    onSubmit: async (values) => {
      // An app sends the values to its server here.
      toast.success('Invitation sent', { description: values.email });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <TextField
        field={form.field('email')}
        label="Work email"
        type="email"
        autoComplete="email"
        required
      />
      <Button {...form.submit} disabled={pending} className="self-start">
        Send the invitation
      </Button>
    </Form>
  );
}
