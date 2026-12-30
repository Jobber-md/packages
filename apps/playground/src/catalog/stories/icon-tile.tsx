import { GraduationCapIcon } from 'lucide-react';

import { IconTile } from '@jobber-space/components/icon-tile';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, given, look, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: look(themeVariants['icon-tile'].variant),
  tone: options(themeVariants.tone, 'neutral'),
  size: look(themeVariants['icon-tile'].size),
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
  render: ({ variant, tone, size }) => (
    <IconTile variant={given(variant)} tone={tone} size={given(size)}>
      <GraduationCapIcon aria-hidden />
    </IconTile>
  ),
  code: (values) =>
    `<IconTile${attributes(controls, values, ['variant', 'tone', 'size'])}>\n  <GraduationCapIcon aria-hidden />\n</IconTile>`,
});
