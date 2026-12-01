import { BoldIcon } from 'lucide-react';

import { Toggle } from '@jobber-space/components/toggle';

import { attributes, boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  defaultPressed: boolean(),
  icon: boolean(),
  disabled: boolean(),
  label: text('Bold'),
};

export const toggleStory = defineStory({
  slug: 'toggle',
  name: 'Toggle',
  category: 'actions',
  about: 'A button that stays pressed: a ghost button, tinted while on',
  module: '@jobber-space/components/toggle',
  imports: 'Toggle',
  controls,
  compact: true,
  matrix: ['defaultPressed', 'icon'],
  render: ({ defaultPressed, icon, disabled, label }) => (
    // Read on mount only: a new key when the control changes it.
    <Toggle
      key={String(defaultPressed)}
      defaultPressed={defaultPressed}
      disabled={disabled}
      aria-label={icon ? label : undefined}
    >
      {icon ? <BoldIcon aria-hidden /> : label}
    </Toggle>
  ),
  code: (values) =>
    `<Toggle${attributes(controls, values, ['defaultPressed', 'disabled'])}${values.icon ? ` aria-label="${values.label}">\n  <BoldIcon aria-hidden />\n</Toggle>` : `>${values.label}</Toggle>`}`,
});
