'use client';

import { ChevronDownIcon } from 'lucide-react';

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from '@jobber-space/components/collapsible';

const transcript = [
  'Agent: Good morning, this is the clinic calling about your appointment.',
  'Ana: Oh, hello. Is it still on Tuesday?',
  'Agent: Yes, Tuesday at nine. Shall I send the address by email?',
  'Ana: Please do, ana@example.com. Thank you.',
];

export default function ShowMore() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p className="text-md text-neutral">
        Ana confirmed the appointment for Tuesday at nine and asked for the address by email.
      </p>
      <Collapsible>
        <CollapsibleTrigger className="text-sm text-neutral-muted">
          The whole transcript
          {/* The trigger is a `group`: its chevron turns while the panel is open. */}
          <ChevronDownIcon
            aria-hidden
            className="size-icon-sm transition-transform duration-normal ease-out group-data-open:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
        <CollapsiblePanel>
          {/* Padding goes on a child: the panel's own height is measured. */}
          <ul className="flex flex-col gap-1 pt-2 text-sm text-neutral-muted">
            {transcript.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}
