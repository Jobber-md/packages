'use client';

import { useState } from 'react';
import { flushSync } from 'react-dom';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import {
  createStepperController,
  Stepper,
  StepperItem,
  StepperList,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@jobber-space/components/stepper';
import { toast } from '@jobber-space/components/toast';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  email: string;
  company: { name: string; city: string };
}

/* The steps, each with the paths of its fields: a group's path takes all that is under it. */
const steps = [
  { value: 'account', title: 'Account', paths: ['email'] },
  { value: 'company', title: 'Company', paths: ['company'] },
  { value: 'review', title: 'Review', paths: [] },
] as const;

const indexOf = (value: string | null) => steps.findIndex((step) => step.value === value);

/** The step that has a path's field. */
const stepOf = (path: string) =>
  steps.find((step) => step.paths.some((own) => path === own || path.startsWith(`${own}.`)));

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
      const { email, company } = value as Values;

      const issues = [
        !email.includes('@') && { path: ['email'], message: 'Enter an email.' },
        company.name === '' && { path: ['company', 'name'], message: 'Enter a name.' },
        company.city === '' && { path: ['company', 'city'], message: 'Enter a city.' },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

/* An invented server, where one email has an account. */
async function signUp({ email }: Values) {
  await new Promise((done) => setTimeout(done, 500));

  return email === 'ana@example.com'
    ? ({
        ok: false,
        error: { detail: 'Check the email.', fields: { email: ['This email has an account.'] } },
      } as const)
    : ({ ok: true } as const);
}

export default function Steps() {
  const [stepper] = useState(() => createStepperController());
  const [step, setStep] = useState<string | null>('account');

  const form = useForm(schema, {
    defaults: { email: '', company: { name: '', city: '' } },
    onSubmit: signUp,
    onSuccess: (_result, { company }) => {
      toast.success(`${company.name} is ready`);
    },
    // Refused on a step that isn't open: opened now, so the form finds the field to focus.
    onError: (problem, [path]) => {
      const refused = path === undefined ? undefined : stepOf(path);

      if (refused) {
        flushSync(() => setStep(refused.value));
      } else {
        toast.error(problem.detail);
      }
    },
  });
  const pending = useFormStore(form, (state) => state.pending);
  const values = useFormStore(form, (state) => state.values);

  return (
    <Form
      {...form.props}
      // The button, and Enter in a field, go on to the next step, and send the form on the last.
      onSubmit={(event) => {
        if (step === 'review') {
          void form.props.onSubmit(event);
        } else {
          event.preventDefault();
          stepper.next();
        }
      }}
      className="w-96 max-w-full"
    >
      <Stepper
        aria-label="Sign up"
        controller={stepper}
        value={step}
        onValueChange={(next, details) => {
          const passed = steps.slice(indexOf(step), indexOf(next));

          // Back is always open; forward, once the steps on the way are valid.
          if (form.check(passed.flatMap(({ paths }) => paths))) {
            setStep(next);
          } else {
            details.cancel();
          }
        }}
      >
        <StepperList>
          {steps.map(({ value, title }) => (
            <StepperItem key={value} value={value}>
              <StepperTrigger />
              <StepperTitle>{title}</StepperTitle>
              <StepperSeparator />
            </StepperItem>
          ))}
        </StepperList>
        <StepperPanel value="account">
          <TextField
            field={form.field('email')}
            label="Email"
            description="ana@example.com has an account."
            type="email"
            required
          />
        </StepperPanel>
        <StepperPanel value="company" className="flex flex-col gap-4">
          <TextField field={form.field('company.name')} label="Company" required />
          <TextField field={form.field('company.city')} label="City" required />
        </StepperPanel>
        <StepperPanel value="review" className="text-md">
          {`${values.company.name}, ${values.company.city}, for ${values.email}.`}
        </StepperPanel>
        <StepperPrevious />
        <Button {...form.submit} disabled={pending}>
          {step === 'review' ? 'Create the account' : 'Next'}
        </Button>
      </Stepper>
    </Form>
  );
}
