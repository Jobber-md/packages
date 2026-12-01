import { Switch, SwitchThumb } from '@jobber-space/components/switch';

import { attributes, boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  defaultChecked: boolean(true),
  disabled: boolean(),
  label: text('Allow retake'),
};

export const switchStory = defineStory({
  slug: 'switch',
  name: 'Switch',
  category: 'inputs',
  about: 'A setting turned on or off at once, beside its label',
  module: '@jobber-space/components/switch',
  imports: 'Switch, SwitchThumb',
  controls,
  compact: true,
  matrix: ['defaultChecked', 'disabled'],
  render: ({ defaultChecked, disabled, label }) => (
    <label className="flex items-center gap-3 text-md text-neutral">
      {/* Keyed by its first value: defaultChecked is read once. */}
      <Switch key={String(defaultChecked)} defaultChecked={defaultChecked} disabled={disabled}>
        <SwitchThumb />
      </Switch>
      {label}
    </label>
  ),
  code: (values) =>
    `<label>\n  <Switch${values.defaultChecked ? ' defaultChecked' : ''}${attributes(controls, values, ['disabled'])}>\n    <SwitchThumb />\n  </Switch>\n  ${values.label}\n</label>`,
});
