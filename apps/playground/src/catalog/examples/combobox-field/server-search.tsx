'use client';

import { useState } from 'react';

import { useAsyncOptions } from '@jobber-space/components/async-options';
import type { AsyncOptionsContext } from '@jobber-space/components/async-options';
import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { ComboboxField } from '@jobber-space/form/fields/combobox-field';
import type { ComboboxFieldOption } from '@jobber-space/form/fields/combobox-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  customer: string | null;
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
      const { customer } = value as Values;

      return customer === null
        ? { issues: [{ path: ['customer'], message: 'Choose the customer to bill.' }] }
        : { value: value as Values };
    },
  },
};

const customers: ComboboxFieldOption[] = [
  { value: 'c-201', label: 'Ana Rusu', description: 'ana@example.com' },
  { value: 'c-202', label: 'Ion Ciobanu', description: 'ion@example.com' },
  { value: 'c-203', label: 'Maria Lungu', description: 'maria@example.com' },
  { value: 'c-204', label: 'Victor Popa', description: 'victor@example.com' },
  { value: 'c-205', label: 'Elena Sârbu', description: 'elena@example.com' },
  { value: 'c-206', label: 'Andrei Munteanu', description: 'andrei@example.com' },
];

/*
 * An invented search, as a server would answer it after half a second. A newer search
 * aborts this one: an app passes the signal to its fetch.
 */
function searchCustomers(query: string, { signal }: AsyncOptionsContext) {
  return new Promise<ComboboxFieldOption[]>((done, fail) => {
    const timer = setTimeout(() => {
      const text = query.trim().toLowerCase();

      done(customers.filter((customer) => customer.label.toLowerCase().includes(text)));
    }, 500);

    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      fail(signal.reason);
    });
  });
}

export default function ServerSearch() {
  const results = useAsyncOptions(searchCustomers, { immediate: true });
  const [chosen, setChosen] = useState<ComboboxFieldOption | null>(null);

  const form = useForm(schema, {
    defaults: { customer: null },
    // The chosen customer is kept, so the field still shows their name after another search.
    onFieldChange: {
      customer: (id) => setChosen(results.items.find((item) => item.value === id) ?? null),
    },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Invoice created', { description: `Customer: ${values.customer}` });
    },
  });

  const options =
    chosen && !results.items.some((item) => item.value === chosen.value)
      ? [chosen, ...results.items]
      : results.items;

  return (
    <Form {...form.props} className="w-80">
      <ComboboxField
        field={form.field('customer')}
        label="Customer"
        options={options}
        placeholder="Search customers"
        filter={false}
        loading={results.status === 'loading'}
        loadingText="Searching…"
        onQueryChange={results.setQuery}
      />
      <Button {...form.submit} className="self-start">
        Create invoice
      </Button>
    </Form>
  );
}
