import { BellIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { Status, StatusIndicator } from '@jobber-space/components/status';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, given, look, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  tone: options(themeVariants.tone, 'neutral'),
  placement: look(themeVariants['status-indicator'].layout),
  size: look(themeVariants.status.size),
  overflow: look(themeVariants.status.layout),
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
        <StatusIndicator tone={tone} size={given(size)} layout="corner" />
      </Button>
    ) : (
      <Status tone={tone} size={given(size)} layout={given(overflow)}>
        <StatusIndicator />
        {label}
      </Status>
    ),
  code: (values) =>
    values.placement === 'corner'
      ? `<Button variant="ghost" tone="neutral" aria-label="Notifications: ${values.label}">\n  <BellIcon aria-hidden />\n  <StatusIndicator${attributes(controls, values, ['tone', 'size'])} layout="corner" />\n</Button>`
      : `<Status${attributes(controls, values, ['tone', 'size', 'overflow'], { overflow: 'layout' })}>\n  <StatusIndicator />\n  ${values.label}\n</Status>`,
});
