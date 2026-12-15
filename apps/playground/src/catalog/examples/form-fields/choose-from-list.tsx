'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { ComboboxField } from '@jobber-space/form/fields/combobox-field';
import { SelectField } from '@jobber-space/form/fields/select-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  /** A person's id, `null` until one is chosen. */
  reviewer: string | null;
  role: string;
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

      return values.reviewer === null
        ? { issues: [{ path: ['reviewer'], message: 'Choose who reviews the calls.' }] }
        : { value: values };
    },
  },
};

// A long list is searched: by a person's name, or by the keywords, their email.
const people = [
  { value: 'ana', label: 'Ana Rusu', keywords: ['ana@example.com'] },
  { value: 'ion', label: 'Ion Ceban', keywords: ['ion@example.com'] },
  { value: 'maria', label: 'Maria Lungu', keywords: ['maria@example.com'] },
  { value: 'victor', label: 'Victor Popa', keywords: ['victor@example.com'] },
];

// A short list is chosen from at a glance.
const roles = [
  { value: 'viewer', label: 'Viewer', description: 'Listens to the calls' },
  { value: 'reviewer', label: 'Reviewer', description: 'Scores the calls' },
  { value: 'lead', label: 'Lead', description: 'Scores and closes reviews' },
];

export default function ChooseFromList() {
  const form = useForm(schema, {
    defaults: { reviewer: null, role: 'reviewer' },
    onSubmit: async (values) => {
      const name = people.find((person) => person.value === values.reviewer)?.label;

      // An app sends the ids to its server here.
      toast.success(`${name} reviews the calls`, { description: `As ${values.role}` });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <ComboboxField
        field={form.field('reviewer')}
        label="Reviewer"
        options={people}
        placeholder="Search people"
      />
      <SelectField field={form.field('role')} label="Role" options={roles} />
      <Button {...form.submit} disabled={pending} className="self-start">
        Assign
      </Button>
    </Form>
  );
}
