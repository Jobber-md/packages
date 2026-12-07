'use client';

import { Form } from '@jobber-space/components/form';
import { SelectField } from '@jobber-space/form/fields/select-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

export type SelectFieldKind = 'id' | 'number' | 'boolean';

interface Values {
  team: string | null;
  weekday: number | null;
  paid: boolean | null;
  teams: string[];
  weekdays: number[];
  answers: boolean[];
}

/* A Standard Schema written by hand that takes any values: the page shows the field, not rules. */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'playground',
    types: undefined as { input: Values; output: Values } | undefined,
    validate: (value: unknown) => ({ value: value as Values }),
  },
};

const teams = [
  { value: 'sales', label: 'Sales' },
  { value: 'support', label: 'Support' },
  { value: 'billing', label: 'Billing' },
];

/* Weekdays as numbers, as a schedule keeps them: Monday is 1. */
const weekdays = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
];

const answers = [
  { value: true, label: 'Paid' },
  { value: false, label: 'Unpaid' },
];

const filled: Values = {
  team: 'support',
  weekday: 1,
  paid: false,
  teams: ['sales'],
  weekdays: [1, 3],
  answers: [],
};

const empty: Values = {
  team: null,
  weekday: null,
  paid: null,
  teams: [],
  weekdays: [],
  answers: [],
};

interface SelectFieldDemoProps {
  kind: SelectFieldKind;
  multiple: boolean;
  /** The empty choice of one value: "No team", "Any day", "Either". */
  emptyLabel: boolean;
  /** Whether the form starts with nothing chosen. */
  empty: boolean;
  placeholder: string;
  /** Whether the options are still on their way: the field shows a skeleton. */
  loading: boolean;
  disabled: boolean;
}

/** A SelectField over an id, a number or a yes or no, one value or a list, with what the form keeps beside it. */
export function SelectFieldDemo({
  kind,
  multiple,
  emptyLabel,
  empty: startEmpty,
  placeholder,
  loading,
  disabled,
}: SelectFieldDemoProps) {
  const form = useForm(schema, {
    defaults: startEmpty ? empty : filled,
    onSubmit: async () => ({ ok: true }),
  });
  const kept = useFormStore(form, (state) => state.values);

  // Options an app fetches are `undefined` until they come.
  const loaded = <T,>(list: T) => (loading ? undefined : list);

  const common = { disabled, ...(placeholder && { placeholder }) };
  const none = (text: string) => (emptyLabel ? { emptyLabel: text } : {});

  const field = multiple ? (
    kind === 'id' ? (
      <SelectField
        multiple
        field={form.field('teams')}
        label="Teams"
        options={loaded(teams)}
        {...common}
      />
    ) : kind === 'number' ? (
      <SelectField
        multiple
        field={form.field('weekdays')}
        label="Days"
        options={loaded(weekdays)}
        {...common}
      />
    ) : (
      <SelectField
        multiple
        field={form.field('answers')}
        label="Invoices"
        options={loaded(answers)}
        {...common}
      />
    )
  ) : kind === 'id' ? (
    <SelectField
      field={form.field('team')}
      label="Team"
      options={loaded(teams)}
      {...none('No team')}
      {...common}
    />
  ) : kind === 'number' ? (
    <SelectField
      field={form.field('weekday')}
      label="Day"
      options={loaded(weekdays)}
      {...none('Any day')}
      {...common}
    />
  ) : (
    <SelectField
      field={form.field('paid')}
      label="Invoice"
      options={loaded(answers)}
      {...none('Either')}
      {...common}
    />
  );
  const path = multiple
    ? { id: 'teams', number: 'weekdays', boolean: 'answers' }[kind]
    : { id: 'team', number: 'weekday', boolean: 'paid' }[kind];

  return (
    <div className="flex w-full max-w-xl flex-col gap-6 sm:flex-row">
      <Form {...form.props} className="w-full max-w-xs">
        {field}
      </Form>
      <pre className="h-fit min-w-0 overflow-x-auto rounded-md bg-surface-muted p-3 text-xs text-neutral-muted">
        {JSON.stringify({ [path]: kept[path as keyof Values] }, null, 2)}
      </pre>
    </div>
  );
}
