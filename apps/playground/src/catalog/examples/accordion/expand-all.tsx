'use client';

import { useState } from 'react';

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@jobber-space/components/accordion';
import { Button } from '@jobber-space/components/button';

const steps = [
  { value: 'greet', title: 'Greeting the caller', text: 'Say your name and the company’s.' },
  { value: 'listen', title: 'Listening', text: 'Let the caller finish before you answer.' },
  { value: 'close', title: 'Closing the call', text: 'End with the next step, never a question.' },
];

export default function ExpandAll() {
  const [open, setOpen] = useState<string[]>([]);

  const allOpen = open.length === steps.length;

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Button
        variant="ghost"
        tone="neutral"
        size="sm"
        className="self-end"
        onClick={() => setOpen(allOpen ? [] : steps.map((step) => step.value))}
      >
        {allOpen ? 'Collapse all' : 'Expand all'}
      </Button>
      <Accordion multiple value={open} onValueChange={setOpen}>
        {steps.map((step) => (
          <AccordionItem key={step.value} value={step.value}>
            <AccordionTrigger>{step.title}</AccordionTrigger>
            <AccordionPanel>{step.text}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
