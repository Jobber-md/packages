'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { TextareaField } from '@jobber-space/form/fields/textarea-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  feedback: string;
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

      return values.feedback.trim().length >= 20
        ? { value: values }
        : { issues: [{ path: ['feedback'], message: 'Write at least 20 characters.' }] };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { feedback: '' },
    onSubmit: async (values) => {
      // An app sends the values to its server here.
      toast.success('Feedback sent', { description: `${values.feedback.length} characters` });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <TextareaField
        field={form.field('feedback')}
        label="Feedback for Ana Rusu"
        description="Ana sees it after the review is closed."
        required
      />
      <Button {...form.submit} disabled={pending} className="self-start">
        Send feedback
      </Button>
    </Form>
  );
}
