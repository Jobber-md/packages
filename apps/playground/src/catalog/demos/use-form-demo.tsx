'use client';

import { Button } from '@jobber-space/components/button';
import { Field, FieldErrors } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Form } from '@jobber-space/components/form';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import { toast } from '@jobber-space/components/toast';
import { NumberField } from '@jobber-space/form/fields/number-field';
import { PasswordField } from '@jobber-space/form/fields/password-field';
import { SelectField } from '@jobber-space/form/fields/select-field';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';
import type { SubmitResult } from '@jobber-space/form/use-form';

interface Values {
  name: string;
  email: string;
  password: string;
  role: string | null;
  places: number | null;
  plan: string;
}

/*
 * A Standard Schema written by hand, so the playground needs no schema library; an app gives
 * its zod, valibot or arktype schema in its place.
 */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'playground',
    types: undefined as { input: Values; output: Values } | undefined,
    validate(value: unknown) {
      const { name, email, password, role, places, plan } = value as Values;

      const issues = [
        !name.trim() && { path: ['name'], message: 'Enter a name.' },
        !/^\S+@\S+\.\S+$/.test(email) && {
          path: ['email'],
          message: 'Enter a full email address.',
        },
        password.length < 8 && { path: ['password'], message: 'Use at least 8 characters.' },
        role === null && { path: ['role'], message: 'Choose a role.' },
        places === null && { path: ['places'], message: 'Enter how many places.' },
        !plan && { path: ['plan'], message: 'Choose a plan.' },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

const empty: Values = {
  name: '',
  email: '',
  password: '',
  role: null,
  places: null,
  plan: '',
};

const filled: Values = {
  name: 'Ana Rusu',
  email: 'ana@example.com',
  password: 'correct horse',
  role: 'editor',
  places: 4,
  plan: 'team',
};

const roles = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'owner', label: 'Owner' },
];

const plans = [
  { value: 'solo', label: 'Solo' },
  { value: 'team', label: 'Team' },
];

/**
 * `start`: what the form opens with. `validate`: when a field's errors show. `refuse`: the
 * server answers that the email is taken.
 */
export function UseFormDemo({
  start,
  validate,
  refuse,
}: {
  start: 'empty' | 'filled';
  validate: 'submit' | 'change' | 'blur';
  refuse: boolean;
}) {
  const form = useForm(schema, {
    defaults: start === 'filled' ? filled : empty,
    validate,
    onSubmit: async (): Promise<SubmitResult> =>
      refuse
        ? {
            ok: false,
            error: {
              detail: 'The account was not created.',
              fields: { email: ['This email is already used.'] },
            },
          }
        : { ok: true },
    onSuccess: () => {
      toast.success('Account created');
    },
    // The person's choice of a plan sets its places; a reset or a filled start doesn't.
    onFieldChange: {
      plan: (plan, actions) => {
        if (plan === 'solo') {
          actions.setValue('places', 1);
        }
      },
    },
  });
  const pending = useFormStore(form, (state) => state.pending);
  const valid = useFormStore(form, (state) => state.valid);

  return (
    <Form {...form.props} className="w-80">
      <TextField field={form.field('name')} label="Full name" required />
      <TextField field={form.field('email')} label="Work email" type="email" required />
      <PasswordField
        field={form.field('password')}
        label="Password"
        autoComplete="new-password"
        required
      />
      <SelectField
        field={form.field('role')}
        label="Role"
        options={roles}
        emptyLabel="Not chosen"
      />
      <NumberField field={form.field('places')} label="Places" min={1} required />
      <form.Field name="plan">
        {(plan) => (
          <Field name={plan.name} invalid={plan.errors.length > 0}>
            <FieldSet>
              <FieldLegend>Plan</FieldLegend>
              <RadioGroup
                value={plan.value}
                onValueChange={(next) => plan.onValueChange(next ?? '')}
              >
                {plans.map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center gap-2 text-md text-neutral"
                  >
                    <Radio value={option.value} />
                    {option.label}
                  </label>
                ))}
              </RadioGroup>
            </FieldSet>
            <FieldErrors errors={plan.errors} />
          </Field>
        )}
      </form.Field>
      {/* `valid` says where the form stands; the button stays enabled, as the submit shows what's wrong. */}
      <p className="text-sm text-neutral-muted">
        {valid ? 'Ready to create.' : 'Some fields still need you.'}
      </p>
      <Button {...form.submit} disabled={pending} className="self-start">
        Create account
      </Button>
    </Form>
  );
}
