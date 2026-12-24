'use client';

import { Button } from '@jobber-space/components/button';
import { DateRangePicker } from '@jobber-space/components/date-range-picker';
import type { DateRange } from '@jobber-space/components/date-range-picker';
import { FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { FormField } from '@jobber-space/form/form-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  stay: DateRange | null;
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
      const { stay } = value as Values;

      return stay === null
        ? { issues: [{ path: ['stay'], message: 'Choose the days of your stay.' }] }
        : { value: value as Values };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { stay: null },
    // An app sends the values to its server here; this one shows them.
    onSubmit: async ({ stay }) => {
      toast.success('Room requested', { description: `${stay?.start} to ${stay?.end}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <FormField field={form.field('stay')}>
        {({ value, errors, onValueChange }) => (
          <>
            <FieldLabel>Stay</FieldLabel>
            <DateRangePicker
              value={value}
              onValueChange={(next) => onValueChange(next)}
              months={2}
              // A stay is two nights at least: three days, counting both ends.
              minDays={3}
            />
            <FieldErrors errors={errors} />
          </>
        )}
      </FormField>
      <Button {...form.submit} className="self-start">
        Request a room
      </Button>
    </Form>
  );
}
