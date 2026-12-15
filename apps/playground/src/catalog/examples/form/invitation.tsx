'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  name: string;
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
      const { name, email } = value as Values;

      const issues = [
        !name.trim() && { path: ['name'], message: 'Enter a name.' },
        !/^\S+@\S+\.\S+$/.test(email) && {
          path: ['email'],
          message: 'Enter a full email address.',
        },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

export default function Invitation() {
  const form = useForm(schema, {
    defaults: { name: '', email: '' },
    onSubmit: async (values) => {
      // An app sends the values to its server here.
      toast.success(`Invitation sent to ${values.name}`, { description: values.email });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <TextField field={form.field('name')} label="Full name" autoComplete="off" required />
      <TextField
        field={form.field('email')}
        label="Work email"
        type="email"
        autoComplete="off"
        description="We send the invitation here."
        required
      />
      <Button {...form.submit} disabled={pending} className="self-start">
        Send the invitation
      </Button>
    </Form>
  );
}
