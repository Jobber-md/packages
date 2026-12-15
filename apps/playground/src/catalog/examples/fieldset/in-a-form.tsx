'use client';

import { Button } from '@jobber-space/components/button';
import { Field, FieldErrors } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Form } from '@jobber-space/components/form';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import { toast } from '@jobber-space/components/toast';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  shift: string;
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

      return values.shift
        ? { value: values }
        : { issues: [{ path: ['shift'], message: 'Choose a shift.' }] };
    },
  },
};

const shifts = [
  { value: 'morning', label: 'Morning, 7:00 to 15:00' },
  { value: 'evening', label: 'Evening, 15:00 to 23:00' },
  { value: 'night', label: 'Night, 23:00 to 7:00' },
];

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { shift: '' },
    onSubmit: async (values) => {
      // An app sends the values to its server here.
      toast.success('Shift chosen', {
        description: shifts.find((shift) => shift.value === values.shift)?.label,
      });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <form.Field name="shift">
        {(shift) => (
          <Field name={shift.name} invalid={shift.errors.length > 0}>
            {/* The legend names the radio group: it needs no label of its own. */}
            <FieldSet>
              <FieldLegend>Shift</FieldLegend>
              <RadioGroup
                value={shift.value}
                onValueChange={(next) => shift.onValueChange(next ?? '')}
              >
                {shifts.map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center gap-2 text-md text-neutral"
                  >
                    <Radio value={option.value} />
                    {option.label}
                  </label>
                ))}
              </RadioGroup>
            </FieldSet>
            <FieldErrors errors={shift.errors} />
          </Field>
        )}
      </form.Field>
      <Button {...form.submit} disabled={pending} className="self-start">
        Choose
      </Button>
    </Form>
  );
}
