'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { PasswordField } from '@jobber-space/form/fields/password-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  password: string;
  repeat: string;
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
      const { password, repeat } = value as Values;

      const issues = [
        password.length < 10 && { path: ['password'], message: 'Use 10 characters or more.' },
        repeat !== password && { path: ['repeat'], message: 'The two passwords differ.' },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

export default function ValidateOnBlur() {
  const form = useForm(schema, {
    defaults: { password: '', repeat: '' },
    validate: 'blur',
    onSubmit: async (_values, actions) => {
      // An app sends the password here, then drops it from the form.
      actions.reset();
      toast.success('Password changed');
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <PasswordField
        field={form.field('password')}
        label="New password"
        autoComplete="new-password"
        required
      />
      <PasswordField
        field={form.field('repeat')}
        label="Repeat the password"
        autoComplete="new-password"
        required
      />
      <Button {...form.submit} disabled={pending} className="self-start">
        Change password
      </Button>
    </Form>
  );
}
