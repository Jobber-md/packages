'use client';

import { Button } from '@jobber-space/components/button';
import { FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { TimeInput } from '@jobber-space/components/time-input';
import { toast } from '@jobber-space/components/toast';
import { FormField } from '@jobber-space/form/form-field';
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
        <FormField field={form.field('opens')}>
          {({ value, errors, onValueChange }) => (
            <>
              <FieldLabel>Opens</FieldLabel>
              <TimeInput value={value} onValueChange={(next) => onValueChange(next)} />
              <FieldErrors errors={errors} />
            </>
          )}
        </FormField>
        <FormField field={form.field('closes')}>
          {({ value, errors, onValueChange }) => (
            <>
              <FieldLabel>Closes</FieldLabel>
              <TimeInput value={value} onValueChange={(next) => onValueChange(next)} />
              <FieldErrors errors={errors} />
            </>
          )}
        </FormField>
      </div>
      <Button {...form.submit} className="self-start">
        Save hours
      </Button>
    </Form>
  );
}
