'use client';

import { ChevronDownIcon } from 'lucide-react';

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from '@jobber-space/components/collapsible';
import { Switch } from '@jobber-space/components/switch';

const common = ['Email me a summary of each call', 'Record calls'];

const advanced = ['Keep recordings for a year', 'Send transcripts to the CRM', 'Mask card numbers'];

export default function AdvancedSettings() {
  return (
    <section aria-label="Call settings" className="flex w-80 flex-col gap-3">
      {common.map((setting) => (
        <label
          key={setting}
          className="flex items-center justify-between gap-3 text-md text-neutral"
        >
          {setting}
          <Switch defaultChecked />
        </label>
      ))}
      {/* The settings few people change wait behind a trigger, out of the way of the rest. */}
      <Collapsible>
        <CollapsibleTrigger className="text-md text-neutral">
          Advanced
          <ChevronDownIcon
            aria-hidden
            className="size-icon-md text-neutral-subtle transition-transform duration-normal ease-out group-data-open:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
        <CollapsiblePanel>
          <div className="flex flex-col gap-3 pt-3">
            {advanced.map((setting) => (
              <label
                key={setting}
                className="flex items-center justify-between gap-3 text-md text-neutral"
              >
                {setting}
                <Switch />
              </label>
            ))}
          </div>
        </CollapsiblePanel>
      </Collapsible>
    </section>
  );
}
