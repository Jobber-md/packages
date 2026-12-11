import { BellIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { Status, StatusIndicator, statusVariants } from '@jobber-space/components/status';

import { attributes, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  tone: options(statusVariants.tone, 'neutral'),
  placement: options(statusVariants.placement, 'inline'),
  size: options(statusVariants.size, 'md'),
  overflow: options(statusVariants.overflow, 'truncate'),
  label: text('Published'),
};

export const statusStory = defineStory({
  slug: 'status',
  name: 'Status',
  category: 'display',
  about: 'A record’s state in a row: a dot in its colour and the word; the dot alone on a button',
  module: '@jobber-space/components/status',
  imports: 'Status, StatusIndicator',
  controls,
  compact: 'tone',
  render: ({ tone, placement, size, overflow, label }) =>
    placement === 'corner' ? (
      <Button variant="ghost" tone="neutral" aria-label={`Notifications: ${label}`}>
        <BellIcon aria-hidden />
        <StatusIndicator tone={tone} size={size} placement="corner" />
      </Button>
    ) : (
      <Status tone={tone} size={size} overflow={overflow}>
        <StatusIndicator />
        {label}
      </Status>
    ),
  code: (values) =>
    values.placement === 'corner'
      ? `<Button variant="ghost" tone="neutral" aria-label="Notifications: ${values.label}">\n  <BellIcon aria-hidden />\n  <StatusIndicator${attributes(controls, values, ['tone', 'size'])} placement="corner" />\n</Button>`
      : `<Status${attributes(controls, values, ['tone', 'size', 'overflow'])}>\n  <StatusIndicator />\n  ${values.label}\n</Status>`,
});
