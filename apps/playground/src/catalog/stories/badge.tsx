import { Badge, badgeVariants } from '@jobber-space/components/badge';

import { attributes, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  tone: options(badgeVariants.tone, 'neutral'),
  variant: options(badgeVariants.variant, 'subtle'),
  size: options(badgeVariants.size, 'sm'),
  label: text('New'),
};

export const badgeStory = defineStory({
  slug: 'badge',
  name: 'Badge',
  category: 'display',
  about: 'A short status or count beside a title: subtle, solid or outline, by tone',
  module: '@jobber-space/components/badge',
  imports: 'Badge',
  controls,
  compact: 'tone',
  render: ({ tone, variant, size, label }) => (
    <Badge tone={tone} variant={variant} size={size}>
      {label}
    </Badge>
  ),
  code: (values) =>
    `<Badge${attributes(controls, values, ['tone', 'variant', 'size'])}>${values.label}</Badge>`,
});
