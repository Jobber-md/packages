'use client';

import { Button } from '@jobber-space/components/button';
import { Checkbox } from '@jobber-space/components/checkbox';
import { CheckboxGroup } from '@jobber-space/components/checkbox-group';
import { FieldErrors } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { FormField } from '@jobber-space/form/form-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  days: string[];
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
      const { days } = value as Values;

      return days.length === 0
        ? { issues: [{ path: ['days'], message: 'Choose at least one day.' }] }
        : { value: value as Values };
    },
  },
};

const days = [
  { value: 'mon', label: 'Monday' },
  { value: 'tue', label: 'Tuesday' },
  { value: 'wed', label: 'Wednesday' },
  { value: 'thu', label: 'Thursday' },
  { value: 'fri', label: 'Friday' },
];

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { days: [] },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Schedule saved', { description: values.days.join(', ') });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      {/* The form has no field of its own for a group of boxes: the list of values is bound here. */}
      <FormField field={form.field('days')}>
        {({ value, errors, onValueChange }) => (
          <>
            <FieldSet>
              <FieldLegend>Days in the office</FieldLegend>
              <CheckboxGroup value={value} onValueChange={onValueChange}>
                {days.map((day) => (
                  <label key={day.value} className="flex items-center gap-2 text-md text-neutral">
                    <Checkbox value={day.value} />
                    {day.label}
                  </label>
                ))}
              </CheckboxGroup>
            </FieldSet>
            <FieldErrors errors={errors} />
          </>
        )}
      </FormField>
      <Button {...form.submit} className="self-start">
        Save schedule
      </Button>
    </Form>
  );
}
