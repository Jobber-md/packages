'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { ComboboxField } from '@jobber-space/form/fields/combobox-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  assignee: string | null;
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
      const { assignee } = value as Values;

      return assignee === null
        ? { issues: [{ path: ['assignee'], message: 'Choose who takes the ticket.' }] }
        : { value: value as Values };
    },
  },
};

const people = [
  { value: 'u-101', label: 'Ana Rusu' },
  { value: 'u-102', label: 'Ion Ciobanu' },
  { value: 'u-103', label: 'Maria Lungu' },
  { value: 'u-104', label: 'Victor Popa' },
];

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { assignee: null },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Ticket assigned', { description: `Assignee: ${values.assignee}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <ComboboxField
        field={form.field('assignee')}
        label="Assignee"
        options={people}
        placeholder="Search people"
      />
      <Button {...form.submit} className="self-start">
        Assign
      </Button>
    </Form>
  );
}
