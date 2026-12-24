'use client';

import { Button } from '@jobber-space/components/button';
import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from '@jobber-space/components/slider';
import { toast } from '@jobber-space/components/toast';
import { FormField } from '@jobber-space/form/form-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  passMark: number;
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
      const { passMark } = value as Values;

      return passMark < 50
        ? { issues: [{ path: ['passMark'], message: 'A pass mark starts at 50%.' }] }
        : { value: value as Values };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { passMark: 40 },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Test saved', { description: `Pass mark: ${values.passMark}%` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      {/* The form has no field of its own for a slider: its number is bound here. */}
      <FormField field={form.field('passMark')}>
        {({ value, errors, onValueChange }) => (
          <>
            <Slider
              value={value}
              onValueChange={onValueChange}
              step={5}
              format={(mark) => `${mark}%`}
            >
              <FieldLabel>Pass mark</FieldLabel>
              <SliderValue />
              <SliderControl>
                <SliderTrack>
                  <SliderIndicator />
                  <SliderThumb />
                </SliderTrack>
              </SliderControl>
            </Slider>
            <FieldDescription>The share of right answers a learner needs.</FieldDescription>
            <FieldErrors errors={errors} />
          </>
        )}
      </FormField>
      <Button {...form.submit} className="self-start">
        Save test
      </Button>
    </Form>
  );
}
