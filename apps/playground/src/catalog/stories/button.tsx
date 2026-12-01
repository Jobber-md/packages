import { Button } from '@jobber-space/components/button';
import { buttonStyles } from '@jobber-space/components/button/styles';

import { attributes, boolean, text, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(buttonStyles, ['variant', 'tone', 'size']),
  disabled: boolean(),
  label: text('Save changes'),
};

export const buttonStory = defineStory({
  slug: 'button',
  name: 'Button',
  category: 'actions',
  about: 'An action: how it looks (variant) and what it means (tone), any with any',
  module: '@jobber-space/components/button',
  imports: 'Button',
  controls,
  compact: true,
  matrix: ['variant', 'tone'],
  render: ({ variant, tone, size, disabled, label }) => (
    <Button variant={variant} tone={tone} size={size} disabled={disabled}>
      {label}
    </Button>
  ),
  code: (values) =>
    `<Button${attributes(controls, values, ['variant', 'tone', 'size', 'disabled'])}>${values.label}</Button>`,
});
