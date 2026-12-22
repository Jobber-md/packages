'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  createStepperController,
  Stepper,
  StepperDescription,
  StepperItem,
  StepperList,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@jobber-space/components/stepper';

const steps = [
  { value: 'domain', title: 'Domain', description: 'shop.example.com', panel: 'Add the domain.' },
  { value: 'records', title: 'Records', description: 'Two DNS records', panel: 'Add the records.' },
  { value: 'publish', title: 'Publish', description: 'Open to everyone', panel: 'All set.' },
];

const indexOf = (value: string | null) => steps.findIndex((step) => step.value === value);

/** Stands in for a request to a server. */
const check = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 1200);
  });

export default function ServerCheck() {
  const [stepper] = useState(() => createStepperController());
  const [step, setStep] = useState<string | null>('domain');

  return (
    <Stepper
      aria-label="Publish the shop"
      orientation="vertical"
      controller={stepper}
      value={step}
      onValueChange={(next, details) => {
        // Only Check opens the step ahead; a press on it doesn't.
        if (details.reason === 'item-press' && indexOf(next) > indexOf(step)) {
          details.cancel();

          return;
        }

        setStep(next);
      }}
      className="max-w-md"
    >
      <StepperList>
        {steps.map(({ value, title, description }) => (
          <StepperItem key={value} value={value}>
            <StepperTrigger />
            <StepperTitle>{title}</StepperTitle>
            <StepperDescription>{description}</StepperDescription>
            <StepperSeparator />
          </StepperItem>
        ))}
      </StepperList>
      {steps.map(({ value, panel }) => (
        <StepperPanel key={value} value={value} className="text-md">
          {panel}
        </StepperPanel>
      ))}
      <StepperPrevious />
      {step !== 'publish' && (
        <Button
          onClick={async () => {
            await check();
            stepper.next();
          }}
        >
          Check
        </Button>
      )}
    </Stepper>
  );
}
