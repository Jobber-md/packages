import { ClipboardListIcon } from 'lucide-react';

import { IconStack } from '@jobber-space/components/icon-stack';
import { iconStackStyles } from '@jobber-space/components/icon-stack/styles';

import { attributes, boolean, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(iconStackStyles, ['tone', 'size']),
  icon: boolean(true),
};

export const iconStackStory = defineStory({
  slug: 'icon-stack',
  name: 'IconStack',
  category: 'display',
  about: 'Three stacked sheets with an icon on the top one, over an empty state',
  module: '@jobber-space/components/icon-stack',
  imports: 'IconStack',
  controls,
  compact: true,
  matrix: ['tone', 'size'],
  render: ({ tone, size, icon }) => (
    <IconStack tone={tone} size={size}>
      {icon && <ClipboardListIcon aria-hidden />}
    </IconStack>
  ),
  code: (values) =>
    values.icon
      ? `<IconStack${attributes(controls, values, ['tone', 'size'])}>\n  <ClipboardListIcon aria-hidden />\n</IconStack>`
      : `<IconStack${attributes(controls, values, ['tone', 'size'])} />`,
});
