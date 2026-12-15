'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { PasswordField } from '@jobber-space/form/fields/password-field';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  email: string;
  password: string;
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
      const { email, password } = value as Values;

      const issues = [
        !/^\S+@\S+\.\S+$/.test(email) && {
          path: ['email'],
          message: 'Enter a full email address.',
        },
        !password && { path: ['password'], message: 'Enter your password.' },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { email: 'ana@example.com', password: '' },
    onSubmit: async (values, actions) => {
      // An app signs in here; the password isn't kept in the form once it has done its job.
      actions.setValue('password', '');
      toast.success('Signed in', { description: values.email });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <TextField
        field={form.field('email')}
        label="Email"
        type="email"
        autoComplete="username"
        required
      />
      <PasswordField field={form.field('password')} label="Password" required />
      <Button {...form.submit} disabled={pending} className="self-start">
        Sign in
      </Button>
    </Form>
  );
}
