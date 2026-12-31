import { Badge } from '@jobber-space/components/badge';

import { variants } from '#/variants';

import { attributes, given, look, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  tone: options(variants.tone, 'neutral'),
  variant: look(variants.badge.variant),
  size: look(variants.badge.size),
  rounded: look(variants.badge.rounded),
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
  render: ({ tone, variant, size, rounded, label }) => (
    <Badge tone={tone} variant={given(variant)} size={given(size)} rounded={given(rounded)}>
      {label}
    </Badge>
  ),
  code: (values) =>
    `<Badge${attributes(controls, values, ['tone', 'variant', 'size', 'rounded'])}>${values.label}</Badge>`,
});
