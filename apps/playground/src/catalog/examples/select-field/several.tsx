'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { SelectField } from '@jobber-space/form/fields/select-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  languages: string[];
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
      const { languages } = value as Values;

      return languages.length === 0
        ? { issues: [{ path: ['languages'], message: 'Choose at least one language.' }] }
        : { value: value as Values };
    },
  },
};

const languages = [
  { value: 'en', label: 'English' },
  { value: 'ro', label: 'Romanian' },
  { value: 'ru', label: 'Russian' },
  { value: 'fr', label: 'French' },
];

export default function Several() {
  const form = useForm(schema, {
    defaults: { languages: ['en'] },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Languages saved', { description: values.languages.join(', ') });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <SelectField
        multiple
        field={form.field('languages')}
        label="Languages spoken"
        options={languages}
        placeholder="Choose languages"
      />
      <Button {...form.submit} className="self-start">
        Save
      </Button>
    </Form>
  );
}
