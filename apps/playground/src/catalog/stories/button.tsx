import { Button } from '@jobber-space/components/button';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: options(themeVariants.button.variant, 'solid'),
  tone: options(themeVariants.tone, 'primary'),
  size: look(themeVariants.button.size),
  disabled: boolean(),
  loading: boolean(),
  slow: boolean(),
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
  compact: 'variant',
  render: ({ variant, tone, size, disabled, loading, slow, label }) => (
    <Button
      variant={variant}
      tone={tone}
      size={given(size)}
      disabled={disabled}
      // Held pending from outside, as a form's submit button while the form sends.
      loading={loading}
      // A save that takes two seconds: the button waits for its promise, with a spinner.
      {...(slow && { onClick: () => new Promise<void>((done) => setTimeout(done, 2000)) })}
    >
      {label}
    </Button>
  ),
  code: (values) =>
    `<Button${attributes(controls, values, ['variant', 'tone', 'size', 'disabled', 'loading'])}${values.slow ? ' onClick={save}' : ''}>${values.label}</Button>`,
});
