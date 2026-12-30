import { BellIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { StatusIndicator } from '@jobber-space/components/status';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: options(themeVariants.button.variant, 'ghost'),
  tone: options(themeVariants.tone, 'neutral'),
  size: look(themeVariants.button.size),
  round: boolean(),
  disabled: boolean(),
  loading: boolean(),
  slow: boolean(),
  unread: boolean(),
};

export const iconButtonStory = defineStory({
  slug: 'icon-button',
  name: 'Icon button',
  category: 'actions',
  about:
    'A Button with only an icon and its name in aria-label: square by its CSS, mostly ghost and neutral',
  module: '@jobber-space/components/button',
  imports: 'Button',
  controls,
  compact: 'variant',
  render: ({ variant, tone, size, round, disabled, loading, slow, unread }) => (
    <Button
      aria-label={unread ? 'Notifications, 3 unread' : 'Notifications'}
      variant={variant}
      tone={tone}
      size={given(size)}
      className={round ? 'rounded-full' : undefined}
      disabled={disabled}
      loading={loading}
      // A press that takes two seconds: the spinner stands in for the icon meanwhile.
      {...(slow && { onClick: () => new Promise<void>((done) => setTimeout(done, 2000)) })}
    >
      <BellIcon aria-hidden />
      {unread && <StatusIndicator tone="primary" layout="corner" />}
    </Button>
  ),
  // Button's own defaults are solid and primary, so an icon button writes its look out.
  code: (values) =>
    `<Button aria-label="${values.unread ? 'Notifications, 3 unread' : 'Notifications'}" variant="${values.variant}" tone="${values.tone}"${attributes(controls, values, ['size', 'disabled', 'loading'])}${values.round ? ' className="rounded-full"' : ''}${values.slow ? ' onClick={open}' : ''}>\n  <BellIcon aria-hidden />${values.unread ? '\n  <StatusIndicator tone="primary" layout="corner" />' : ''}\n</Button>`,
});
