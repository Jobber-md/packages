'use client';

import { Button } from '@jobber-space/components/button';
import { Field, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { TimeInput } from '@jobber-space/components/time-input';
import { toast } from '@jobber-space/components/toast';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  opens: string | null;
  closes: string | null;
}

/*
 * A Standard Schema written by hand, so the example needs no schema library; an app gives its
 * zod, valibot or arktype schema in its place. Times are 24-hour strings, so they compare as text.
 */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'example',
    types: undefined as { input: Values; output: Values } | undefined,
    validate(value: unknown) {
      const { opens, closes } = value as Values;

      const issues = [
        opens === null && { path: ['opens'], message: 'Enter when the shop opens.' },
        (closes === null || (opens !== null && closes <= opens)) && {
          path: ['closes'],
          message: 'Close after it opens.',
        },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { opens: '09:00', closes: null },
    // An app sends the values to its server here; this one shows them.
    onSubmit: async ({ opens, closes }) => {
      toast.success('Opening hours saved', { description: `${opens} to ${closes}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <div className="grid grid-cols-2 gap-3">
        <form.Field name="opens">
          {(field) => (
            <Field name={field.name} invalid={field.errors.length > 0}>
              <FieldLabel>Opens</FieldLabel>
              <TimeInput value={field.value} onValueChange={(next) => field.onValueChange(next)} />
              <FieldErrors errors={field.errors} />
            </Field>
          )}
        </form.Field>
        <form.Field name="closes">
          {(field) => (
            <Field name={field.name} invalid={field.errors.length > 0}>
              <FieldLabel>Closes</FieldLabel>
              <TimeInput value={field.value} onValueChange={(next) => field.onValueChange(next)} />
              <FieldErrors errors={field.errors} />
            </Field>
          )}
        </form.Field>
      </div>
      <Button {...form.submit} className="self-start">
        Save hours
      </Button>
    </Form>
  );
}
