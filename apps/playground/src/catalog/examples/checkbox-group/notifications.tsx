'use client';

import { useState } from 'react';

import { Checkbox } from '@jobber-space/components/checkbox';
import { CheckboxGroup } from '@jobber-space/components/checkbox-group';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';

const channels = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'Text message' },
  { value: 'push', label: 'Push notification' },
];

export default function Notifications() {
  const [chosen, setChosen] = useState<string[]>(['email']);

  return (
    // The legend names the whole group; each label names its own box.
    <FieldSet className="w-64">
      <FieldLegend>Remind me of a booking by</FieldLegend>
      <CheckboxGroup value={chosen} onValueChange={setChosen}>
        {channels.map((channel) => (
          <label key={channel.value} className="flex items-center gap-2 text-md text-neutral">
            <Checkbox value={channel.value} />
            {channel.label}
          </label>
        ))}
      </CheckboxGroup>
    </FieldSet>
  );
}
