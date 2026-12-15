'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { PhoneField } from '@jobber-space/form/fields/phone-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  phone: string;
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

      return values.phone
        ? { value: values }
        : { issues: [{ path: ['phone'], message: 'Enter a number to call back.' }] };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { phone: '' },
    onSubmit: async (values) => {
      // The value is E.164, as a server and an SMS provider take it.
      toast.success('We will call you back', { description: values.phone });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <PhoneField
        field={form.field('phone')}
        label="Call-back number"
        defaultCountry="MD"
        required
      />
      <Button {...form.submit} disabled={pending} className="self-start">
        Request a call
      </Button>
    </Form>
  );
}
