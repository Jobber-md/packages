import { SettingsIcon } from 'lucide-react';

import { IconButton, iconButtonVariants } from '@jobber-space/components/icon-button';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: options(iconButtonVariants.variant, 'ghost'),
  tone: options(iconButtonVariants.tone, 'neutral'),
  size: options(iconButtonVariants.size, 'md'),
  rounded: options(iconButtonVariants.rounded, 'md'),
  disabled: boolean(),
};

export const iconButtonStory = defineStory({
  slug: 'icon-button',
  name: 'IconButton',
  category: 'actions',
  about: 'A square button with an icon and its name in aria-label: ghost and neutral by default',
  module: '@jobber-space/components/icon-button',
  imports: 'IconButton',
  controls,
  compact: 'variant',
  render: ({ variant, tone, size, rounded, disabled }) => (
    <IconButton
      aria-label="Settings"
      variant={variant}
      tone={tone}
      size={size}
      rounded={rounded}
      disabled={disabled}
    >
      <SettingsIcon />
    </IconButton>
  ),
  code: (values) =>
    `<IconButton aria-label="Settings"${attributes(controls, values, ['variant', 'tone', 'size', 'rounded', 'disabled'])}>\n  <SettingsIcon />\n</IconButton>`,
});
