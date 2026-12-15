'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { NumberField } from '@jobber-space/form/fields/number-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  /** `null` while the input is empty. */
  callers: number | null;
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

      return values.callers === null
        ? { issues: [{ path: ['callers'], message: 'Enter how many callers.' }] }
        : { value: values };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { callers: null },
    onSubmit: async (values) => {
      // An app sends the values to its server here.
      toast.success('Campaign saved', { description: `${values.callers} callers` });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <NumberField field={form.field('callers')} label="Callers" min={1} max={40} required />
      <Button {...form.submit} disabled={pending} className="self-start">
        Save campaign
      </Button>
    </Form>
  );
}
