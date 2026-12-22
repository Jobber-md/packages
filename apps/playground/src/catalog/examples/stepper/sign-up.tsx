'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { Field, FieldError, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import {
  Stepper,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@jobber-space/components/stepper';

const steps = [
  { value: 'account', title: 'Account' },
  { value: 'workspace', title: 'Workspace' },
  { value: 'review', title: 'Review' },
];

export default function SignUp() {
  const [step, setStep] = useState<string | null>('account');
  const [email, setEmail] = useState('');
  const [workspace, setWorkspace] = useState('Northwind Bakery');
  const [missing, setMissing] = useState(false);
  const [created, setCreated] = useState(false);

  return (
    <Stepper
      aria-label="Sign up"
      value={step}
      onValueChange={(next, details) => {
        const forward = details.reason === 'next-press' || details.reason === 'item-press';

        if (step === 'account' && forward && !email.includes('@')) {
          details.cancel();
          setMissing(true);

          return;
        }

        setStep(next);
      }}
      className="max-w-md"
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
      <StepperPanel value="account" keepMounted>
        <Field invalid={missing}>
          <FieldLabel>Email</FieldLabel>
          <Input
            type="email"
            placeholder="ana@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setMissing(false);
            }}
          />
          {missing && <FieldError>Enter an email to go on.</FieldError>}
        </Field>
      </StepperPanel>
      <StepperPanel value="workspace" keepMounted>
        <Field>
          <FieldLabel>Workspace name</FieldLabel>
          <Input value={workspace} onChange={(event) => setWorkspace(event.target.value)} />
        </Field>
      </StepperPanel>
      <StepperPanel value="review" className="text-md">
        {created ? `${workspace} is ready.` : `${workspace}, for ${email}.`}
      </StepperPanel>
      <StepperPrevious />
      {step === 'review' ? (
        <Button disabled={created} onClick={() => setCreated(true)}>
          Create
        </Button>
      ) : (
        <StepperNext />
      )}
    </Stepper>
  );
}
