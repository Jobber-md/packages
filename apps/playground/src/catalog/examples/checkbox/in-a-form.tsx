'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { CheckboxField } from '@jobber-space/form/fields/checkbox-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  terms: boolean;
  newsletter: boolean;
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
      const { terms } = value as Values;

      return terms
        ? { value: value as Values }
        : { issues: [{ path: ['terms'], message: 'Accept the terms to create an account.' }] };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { terms: false, newsletter: false },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Account created', { description: JSON.stringify(values) });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <CheckboxField field={form.field('terms')} label="I accept the terms of service" />
      <CheckboxField
        field={form.field('newsletter')}
        label="Send me the monthly newsletter"
        description="One email a month; unsubscribe at any time."
      />
      <Button {...form.submit} className="self-start">
        Create account
      </Button>
    </Form>
  );
}
