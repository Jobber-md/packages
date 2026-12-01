import { ChevronDownIcon } from 'lucide-react';

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from '@jobber-space/components/collapsible';

import { attributes, boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  defaultOpen: boolean(),
  disabled: boolean(),
  label: text('The script’s rules'),
};

const rules = [
  'Greet the caller by name within the first ten seconds.',
  'Confirm the order number before any change.',
  'Close with the next step, never with a question.',
];

export const collapsibleStory = defineStory({
  slug: 'collapsible',
  name: 'Collapsible',
  category: 'layout',
  about: 'One panel shown or hidden by its trigger, its height animated',
  module: '@jobber-space/components/collapsible',
  imports: 'Collapsible, CollapsiblePanel, CollapsibleTrigger',
  controls,
  matrix: ['defaultOpen'],
  render: ({ defaultOpen, disabled, label }) => (
    // A new key per first state: defaultOpen is read once, on mount.
    <Collapsible
      key={String(defaultOpen)}
      defaultOpen={defaultOpen}
      disabled={disabled}
      className="w-80"
    >
      <CollapsibleTrigger className="text-neutral">
        {label}
        <ChevronDownIcon
          aria-hidden
          className="size-icon-md text-neutral-subtle transition-transform duration-normal ease-out group-data-open:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsiblePanel>
        <ul className="flex list-disc flex-col gap-1 ps-5 pt-2 text-md text-neutral-muted">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </CollapsiblePanel>
    </Collapsible>
  ),
  code: (values) =>
    `<Collapsible${attributes(controls, values, ['defaultOpen', 'disabled'])}>\n  <CollapsibleTrigger>\n    ${values.label}\n    <ChevronDownIcon aria-hidden className="group-data-open:rotate-180" />\n  </CollapsibleTrigger>\n  <CollapsiblePanel>\n    <ul className="pt-2">…</ul>\n  </CollapsiblePanel>\n</Collapsible>`,
});
