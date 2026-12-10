import { GraduationCapIcon } from 'lucide-react';

import { IconTile, iconTileVariants } from '@jobber-space/components/icon-tile';

import { attributes, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: options(iconTileVariants.variant, 'outline'),
  tone: options(iconTileVariants.tone, 'neutral'),
  size: options(iconTileVariants.size, 'md'),
  radius: options(iconTileVariants.radius, 'md'),
};

export const iconTileStory = defineStory({
  slug: 'icon-tile',
  name: 'IconTile',
  category: 'display',
  about: 'An icon on a tile: beside a title, in a list row, on an empty state',
  module: '@jobber-space/components/icon-tile',
  imports: 'IconTile',
  controls,
  compact: 'variant',
  render: ({ variant, tone, size, radius }) => (
    <IconTile variant={variant} tone={tone} size={size} radius={radius}>
      <GraduationCapIcon aria-hidden />
    </IconTile>
  ),
  code: (values) =>
    `<IconTile${attributes(controls, values, ['variant', 'tone', 'size', 'radius'])}>\n  <GraduationCapIcon aria-hidden />\n</IconTile>`,
});
