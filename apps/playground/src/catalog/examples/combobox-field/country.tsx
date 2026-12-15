'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { ComboboxField } from '@jobber-space/form/fields/combobox-field';
import type { ComboboxFieldOption } from '@jobber-space/form/fields/combobox-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  country: string | null;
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
      const { country } = value as Values;

      return country === null
        ? { issues: [{ path: ['country'], message: 'Choose the country you ship to.' }] }
        : { value: value as Values };
    },
  },
};

// The keywords are what else a country is found by: its code, its own name.
const countries: ComboboxFieldOption[] = [
  { value: 'at', label: 'Austria', keywords: ['AT', 'Österreich'] },
  { value: 'de', label: 'Germany', keywords: ['DE', 'Deutschland'] },
  { value: 'gr', label: 'Greece', keywords: ['GR', 'Hellas'] },
  { value: 'md', label: 'Moldova', keywords: ['MD'] },
  { value: 'ro', label: 'Romania', keywords: ['RO', 'România'] },
  {
    value: 'ua',
    label: 'Ukraine',
    keywords: ['UA'],
    description: 'Not shipping now',
    disabled: true,
  },
];

export default function Country() {
  const form = useForm(schema, {
    defaults: { country: null },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Address saved', { description: `Country: ${values.country}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <ComboboxField
        field={form.field('country')}
        label="Country"
        options={countries}
        placeholder="Search countries"
      />
      <Button {...form.submit} className="self-start">
        Save address
      </Button>
    </Form>
  );
}
