'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { ComboboxField } from '@jobber-space/form/fields/combobox-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  skills: string[];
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
      const { skills } = value as Values;

      return skills.length > 3
        ? { issues: [{ path: ['skills'], message: 'Choose three skills at most.' }] }
        : { value: value as Values };
    },
  },
};

const skills = [
  { value: 'greeting', label: 'Greeting' },
  { value: 'listening', label: 'Active listening' },
  { value: 'objections', label: 'Handling objections' },
  { value: 'hold', label: 'Hold etiquette' },
  { value: 'closing', label: 'Closing the call' },
  { value: 'notes', label: 'CRM notes' },
];

export default function Several() {
  const form = useForm(schema, {
    defaults: { skills: ['listening'] },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Training plan saved', { description: values.skills.join(', ') });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <ComboboxField
        multiple
        field={form.field('skills')}
        label="Skills to train"
        description="Up to three for this month."
        options={skills}
        placeholder="Add a skill"
      />
      <Button {...form.submit} className="self-start">
        Save plan
      </Button>
    </Form>
  );
}
