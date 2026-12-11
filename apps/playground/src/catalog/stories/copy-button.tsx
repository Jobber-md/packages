import { CopyButton } from '@jobber-space/components/copy-button';
import { iconButtonVariants } from '@jobber-space/components/icon-button';

import { options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: options(iconButtonVariants.variant, 'ghost'),
  tone: options(iconButtonVariants.tone, 'neutral'),
  size: options(iconButtonVariants.size, 'md'),
  value: text('ana@example.com'),
};

export const copyButtonStory = defineStory({
  slug: 'copy-button',
  name: 'CopyButton',
  category: 'actions',
  about: 'Puts a text on the clipboard: a check for two seconds, and "Copied" to a screen reader',
  module: '@jobber-space/components/copy-button',
  imports: 'CopyButton',
  controls,
  render: ({ variant, tone, size, value }) => (
    <div className="flex items-center gap-2 text-md">
      <span className="font-mono">{value}</span>
      <CopyButton
        text={value}
        variant={variant}
        tone={tone}
        size={size}
        aria-label="Copy the email"
      />
    </div>
  ),
  code: (values) =>
    `<CopyButton text="${values.value}" aria-label="Copy the email"${values.variant === 'ghost' ? '' : ` variant="${values.variant}"`}${values.size === 'sm' ? '' : ` size="${values.size}"`} />`,
});
