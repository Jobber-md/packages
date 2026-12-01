import { BellIcon } from 'lucide-react';

import { IconButton } from '@jobber-space/components/icon-button';
import { Status, StatusIndicator } from '@jobber-space/components/status';
import { statusIndicatorStyles, statusStyles } from '@jobber-space/components/status/styles';

import { attributes, text, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(statusIndicatorStyles, ['tone', 'placement']),
  ...variantsOf(statusStyles, ['size', 'overflow']),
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
  compact: true,
  matrix: ['tone', 'size'],
  render: ({ tone, placement, size, overflow, label }) =>
    placement === 'corner' ? (
      <IconButton aria-label={`Notifications: ${label}`}>
        <BellIcon aria-hidden />
        <StatusIndicator tone={tone} size={size} placement="corner" />
      </IconButton>
    ) : (
      <Status tone={tone} size={size} overflow={overflow}>
        <StatusIndicator />
        {label}
      </Status>
    ),
  code: (values) =>
    values.placement === 'corner'
      ? `<IconButton aria-label="Notifications: ${values.label}">\n  <BellIcon aria-hidden />\n  <StatusIndicator${attributes(controls, values, ['tone', 'size'])} placement="corner" />\n</IconButton>`
      : `<Status${attributes(controls, values, ['tone', 'size', 'overflow'])}>\n  <StatusIndicator />\n  ${values.label}\n</Status>`,
});
