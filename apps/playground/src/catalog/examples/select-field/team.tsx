'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { SelectField } from '@jobber-space/form/fields/select-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  team: string | null;
  weekday: number | null;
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
      const { team } = value as Values;

      return team === null
        ? { issues: [{ path: ['team'], message: 'Choose a team.' }] }
        : { value: value as Values };
    },
  },
};

const teams = [
  { value: 'support', label: 'Support', description: 'Calls and chats' },
  { value: 'sales', label: 'Sales', description: 'Offers and renewals' },
  { value: 'billing', label: 'Billing', description: 'Full until March', disabled: true },
];

// Weekdays as numbers, as a schedule keeps them: Monday is 1.
const weekdays = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
];

export default function Team() {
  const form = useForm(schema, {
    defaults: { team: null, weekday: null },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Shift added', { description: JSON.stringify(values) });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <SelectField
        field={form.field('team')}
        label="Team"
        options={teams}
        placeholder="Choose a team"
      />
      <SelectField
        field={form.field('weekday')}
        label="Day off"
        options={weekdays}
        emptyLabel="No day off"
      />
      <Button {...form.submit} className="self-start">
        Add shift
      </Button>
    </Form>
  );
}
