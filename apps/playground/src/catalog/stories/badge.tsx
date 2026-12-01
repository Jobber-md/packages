import { Badge } from '@jobber-space/components/badge';
import { badgeStyles } from '@jobber-space/components/badge/styles';

import { attributes, text, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(badgeStyles, ['tone', 'appearance', 'size']),
  label: text('New'),
};

export const badgeStory = defineStory({
  slug: 'badge',
  name: 'Badge',
  category: 'display',
  about: 'A short status or count beside a title: subtle or solid, by tone',
  module: '@jobber-space/components/badge',
  imports: 'Badge',
  controls,
  compact: true,
  matrix: ['tone', 'appearance'],
  render: ({ tone, appearance, size, label }) => (
    <Badge tone={tone} appearance={appearance} size={size}>
      {label}
    </Badge>
  ),
  code: (values) =>
    `<Badge${attributes(controls, values, ['tone', 'appearance', 'size'])}>${values.label}</Badge>`,
});
