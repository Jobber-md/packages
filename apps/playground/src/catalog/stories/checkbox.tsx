import { Checkbox, CheckboxIndicator } from '@jobber-space/components/checkbox';

import { attributes, boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  state: options(['unchecked', 'checked', 'indeterminate']),
  disabled: boolean(),
  invalid: boolean(),
  label: text('Allow retake'),
};

const checkedOf = {
  unchecked: false,
  checked: true,
  indeterminate: 'indeterminate',
} as const;

const checkedCode = {
  unchecked: '',
  checked: ' defaultChecked',
  indeterminate: ' defaultChecked="indeterminate"',
} as const;

export const checkboxStory = defineStory({
  slug: 'checkbox',
  name: 'Checkbox',
  category: 'inputs',
  about: 'A yes or no beside its label; a dash for a partly chosen group',
  module: '@jobber-space/components/checkbox',
  imports: 'Checkbox, CheckboxIndicator',
  controls,
  compact: true,
  matrix: ['state', 'disabled'],
  render: ({ state, disabled, invalid, label }) => (
    <label className="flex items-center gap-2 text-md text-neutral">
      {/* Keyed by the state: defaultChecked is read once. */}
      <Checkbox
        key={state}
        defaultChecked={checkedOf[state]}
        disabled={disabled}
        aria-invalid={invalid || undefined}
      >
        <CheckboxIndicator />
      </Checkbox>
      {label}
    </label>
  ),
  code: (values) =>
    `<label>\n  <Checkbox${checkedCode[values.state]}${attributes(controls, values, ['disabled', 'invalid'], { invalid: 'aria-invalid' })}>\n    <CheckboxIndicator />\n  </Checkbox>\n  ${values.label}\n</label>`,
});
