import { GraduationCapIcon } from 'lucide-react';

import { IconTile } from '@jobber-space/components/icon-tile';
import { iconTileStyles } from '@jobber-space/components/icon-tile/styles';

import { attributes, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = variantsOf(iconTileStyles, ['variant', 'tone', 'size', 'radius']);

export const iconTileStory = defineStory({
  slug: 'icon-tile',
  name: 'IconTile',
  category: 'display',
  about: 'An icon on a tile: beside a title, in a list row, on an empty state',
  module: '@jobber-space/components/icon-tile',
  imports: 'IconTile',
  controls,
  compact: true,
  matrix: ['variant', 'tone'],
  render: ({ variant, tone, size, radius }) => (
    <IconTile variant={variant} tone={tone} size={size} radius={radius}>
      <GraduationCapIcon aria-hidden />
    </IconTile>
  ),
  code: (values) =>
    `<IconTile${attributes(controls, values, ['variant', 'tone', 'size', 'radius'])}>\n  <GraduationCapIcon aria-hidden />\n</IconTile>`,
});
