'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { OtpField } from '@jobber-space/form/fields/otp-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  code: string;
}

const length = 6;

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

      return values.code.length === length
        ? { value: values }
        : { issues: [{ path: ['code'], message: `Enter all ${length} digits.` }] };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { code: '' },
    onSubmit: async (values) => {
      // An app checks the code on its server here.
      toast.success('Code sent for checking', { description: values.code });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80 items-center">
      <OtpField
        field={form.field('code')}
        label="Verification code"
        length={length}
        // The last digit sends it: the person has nothing left to do.
        onComplete={() => void form.submitForm()}
        required
      />
      <Button {...form.submit} disabled={pending}>
        Verify
      </Button>
    </Form>
  );
}
