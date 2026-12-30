import { Badge } from '@jobber-space/components/badge';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, given, look, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  tone: options(themeVariants.tone, 'neutral'),
  variant: look(themeVariants.badge.variant),
  size: look(themeVariants.badge.size),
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
    <Badge tone={tone} variant={given(variant)} size={given(size)}>
      {label}
    </Badge>
  ),
  code: (values) =>
    `<Badge${attributes(controls, values, ['tone', 'variant', 'size'])}>${values.label}</Badge>`,
});
