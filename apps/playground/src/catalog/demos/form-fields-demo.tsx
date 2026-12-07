'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { CheckboxField } from '@jobber-space/form/fields/checkbox-field';
import { ComboboxField } from '@jobber-space/form/fields/combobox-field';
import { DateField } from '@jobber-space/form/fields/date-field';
import { DateTimeField } from '@jobber-space/form/fields/date-time-field';
import { NumberField } from '@jobber-space/form/fields/number-field';
import { PhoneField } from '@jobber-space/form/fields/phone-field';
import { SwitchField } from '@jobber-space/form/fields/switch-field';
import { TextareaField } from '@jobber-space/form/fields/textarea-field';
import { subField, useForm, useFormStore } from '@jobber-space/form/use-form';
import type { FieldRef } from '@jobber-space/form/use-form';

import { playgroundLocale } from '#/lib/locale';

interface Period {
  from: string | null;
  to: string | null;
}

interface Values {
  lead: string | null;
  skills: string[];
  /** An optional text of an API: `null` while empty, never `''`. */
  notes: string | null;
  /** A number that is always there: emptied, the input brings it back. */
  callers: number;
  period: Period;
  firstCall: string | null;
  phone: string;
  /** Unset until chosen, as a value with a default in a schema. */
  notify: boolean | undefined;
  consent: boolean;
}

/* A Standard Schema written by hand, as on useForm's page. */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'playground',
    types: undefined as { input: Values; output: Values } | undefined,
    validate(value: unknown) {
      const { lead, skills, period, phone, consent } = value as Values;

      const issues = [
        lead === null && { path: ['lead'], message: 'Choose who leads it.' },
        skills.length === 0 && { path: ['skills'], message: 'Choose at least one skill.' },
        period.from === null && { path: ['period', 'from'], message: 'Choose the first day.' },
        period.from !== null &&
          period.to !== null &&
          period.to < period.from && {
            path: ['period', 'to'],
            message: 'The last day comes after the first.',
          },
        !phone && { path: ['phone'], message: 'Enter a number to call back.' },
        !consent && { path: ['consent'], message: 'Agree to record the calls.' },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

const people = [
  { value: 'ana', label: 'Ana Rusu', keywords: ['ana@example.com'] },
  { value: 'ion', label: 'Ion Ceban', keywords: ['ion@example.com'] },
  { value: 'maria', label: 'Maria Lungu', keywords: ['maria@example.com'] },
];

const skills = [
  { value: 'greeting', label: 'Greeting' },
  { value: 'listening', label: 'Active listening' },
  { value: 'objections', label: 'Handling objections' },
  { value: 'closing', label: 'Closing the call' },
];

const empty: Values = {
  lead: null,
  skills: [],
  notes: null,
  callers: 5,
  period: { from: null, to: null },
  firstCall: null,
  phone: '',
  notify: undefined,
  consent: false,
};

/* A group of fields under one path of the form, as an app writes its own. */
function PeriodFields({ field }: { field: FieldRef<Period> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DateField
        field={subField(field, 'from')}
        label="First day"
        locale={playgroundLocale}
        required
      />
      <DateField field={subField(field, 'to')} label="Last day" locale={playgroundLocale} />
    </div>
  );
}

/** A campaign's settings with every field of @jobber-space/form/fields beyond useForm's page. */
export function FormFieldsDemo() {
  const form = useForm(schema, {
    defaults: empty,
    onSubmit: async () => ({ ok: true }),
    onSuccess: () => {
      toast.success('Campaign saved');
    },
  });
  const pending = useFormStore(form, (state) => state.pending);
  const kept = useFormStore(form, (state) => state.values);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6 md:flex-row">
      <Form {...form.props} className="w-full max-w-md">
        <ComboboxField
          field={form.field('lead')}
          label="Lead"
          options={people}
          placeholder="Search people"
        />
        <ComboboxField
          multiple
          field={form.field('skills')}
          label="Skills"
          options={skills}
          placeholder="Add a skill"
        />
        <TextareaField
          field={form.field('notes')}
          label="Notes"
          placeholder="What the callers should know"
          empty={null}
        />
        <NumberField field={form.field('callers')} label="Callers" min={1} empty="keep" required />
        <PeriodFields field={form.field('period')} />
        <DateTimeField
          field={form.field('firstCall')}
          label="First call"
          locale={playgroundLocale}
          defaultTime="09:00"
        />
        <PhoneField
          field={form.field('phone')}
          label="Call-back number"
          defaultCountry="MD"
          required
        />
        <SwitchField
          field={form.field('notify')}
          label="Notify the team"
          description="An email to every caller when it starts."
        />
        <CheckboxField
          field={form.field('consent')}
          label="Record the calls"
          description="The callers are told at the start of each call."
        />
        <Button {...form.submit} disabled={pending} className="self-start">
          Save campaign
        </Button>
      </Form>
      <pre className="h-fit min-w-0 overflow-x-auto rounded-md bg-surface-muted p-3 text-xs text-neutral-muted">
        {JSON.stringify(kept, null, 2)}
      </pre>
    </div>
  );
}
