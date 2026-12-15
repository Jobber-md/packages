'use client';

import { useEffect, useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import type { SelectFieldOption } from '@jobber-space/form/fields/select-field';
import { SelectField } from '@jobber-space/form/fields/select-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  manager: string | null;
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
      const { manager } = value as Values;

      return manager === null
        ? { issues: [{ path: ['manager'], message: 'Choose a manager.' }] }
        : { value: value as Values };
    },
  },
};

// Two seconds of an invented request, as a list from a server would take.
function fetchManagers() {
  return new Promise<SelectFieldOption[]>((done) =>
    setTimeout(
      () =>
        done([
          { value: 'ana', label: 'Ana Rusu' },
          { value: 'ion', label: 'Ion Ciobanu' },
          { value: 'maria', label: 'Maria Lungu' },
        ]),
      2000,
    ),
  );
}

export default function LoadingOptions() {
  const [managers, setManagers] = useState<SelectFieldOption[]>();

  useEffect(() => {
    void fetchManagers().then(setManagers);
  }, []);

  // The value is there before the options: the field shows its label once they come.
  const form = useForm(schema, {
    defaults: { manager: 'maria' },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Manager changed', { description: `Manager: ${values.manager}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <SelectField field={form.field('manager')} label="Manager" options={managers} />
      <Button {...form.submit} className="self-start">
        Save
      </Button>
    </Form>
  );
}
