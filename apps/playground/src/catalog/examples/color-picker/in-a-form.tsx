'use client';

import { Button } from '@jobber-space/components/button';
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from '@jobber-space/components/color-picker';
import { FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { Popover, PopoverContent, PopoverTrigger } from '@jobber-space/components/popover';
import { toast } from '@jobber-space/components/toast';
import { TextField } from '@jobber-space/form/fields/text-field';
import { FormField } from '@jobber-space/form/form-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  name: string;
  color: string;
}

/*
 * A Standard Schema written by hand, so the example needs no schema library; an app gives its
 * zod, valibot or arktype schema in its place. A color picker always holds a color, so only
 * the name has a rule.
 */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'example',
    types: undefined as { input: Values; output: Values } | undefined,
    validate(value: unknown) {
      const { name } = value as Values;

      return name.trim()
        ? { value: value as Values }
        : { issues: [{ path: ['name'], message: 'Name the label.' }] };
    },
  },
};

const presets = ['#e03131', '#f08c00', '#2f9e44', '#1c7ed6', '#6741d9', '#c2255c'];

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { name: 'Urgent', color: '#e03131' },
    // An app sends the values to its server here; this one shows them.
    onSubmit: async ({ name, color }) => {
      toast.success('Label created', { description: `${name}, ${color}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <TextField field={form.field('name')} label="Label" required />
      <FormField field={form.field('color')}>
        {({ value, onValueChange }) => (
          <>
            <FieldLabel>Color</FieldLabel>
            <ColorPicker value={value} onValueChange={(next) => onValueChange(next)}>
              {/* A form row keeps the swatch; the picker opens beside it. */}
              <Popover>
                <PopoverTrigger
                  render={<Button variant="outline" tone="neutral" className="self-start px-2" />}
                >
                  <ColorPickerSwatch className="size-5 rounded-sm" />
                  {value}
                </PopoverTrigger>
                <PopoverContent align="start" className="flex w-72 flex-col gap-3">
                  <ColorPickerArea>
                    <ColorPickerAreaThumb />
                  </ColorPickerArea>
                  <ColorPickerSlider channel="hue">
                    <ColorPickerSliderThumb />
                  </ColorPickerSlider>
                  <ColorPickerInput />
                  <ColorPickerSwatches>
                    {presets.map((preset) => (
                      <ColorPickerSwatchItem key={preset} value={preset} />
                    ))}
                  </ColorPickerSwatches>
                </PopoverContent>
              </Popover>
            </ColorPicker>
          </>
        )}
      </FormField>
      <Button {...form.submit} className="self-start">
        Create label
      </Button>
    </Form>
  );
}
