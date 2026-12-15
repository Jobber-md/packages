'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { SelectField } from '@jobber-space/form/fields/select-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  role: string | null;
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
      const { role } = value as Values;

      return role === null
        ? { issues: [{ path: ['role'], message: 'Choose a role.' }] }
        : { value: value as Values };
    },
  },
};

const roles = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'owner', label: 'Owner' },
];

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { role: null },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Invitation sent', { description: `Role: ${values.role}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <SelectField
        field={form.field('role')}
        label="Role"
        options={roles}
        placeholder="Choose a role"
      />
      <Button {...form.submit} className="self-start">
        Send invitation
      </Button>
    </Form>
  );
}
