import { Separator } from '@jobber-space/components/separator';
import { separatorStyles } from '@jobber-space/components/separator/styles';
import { cn } from '@jobber-space/components/utils';

import { attributes, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = variantsOf(separatorStyles, ['orientation']);

export const separatorStory = defineStory({
  slug: 'separator',
  name: 'Separator',
  category: 'display',
  about: 'A line between groups of content, across or between items in a row',
  module: '@jobber-space/components/separator',
  imports: 'Separator',
  controls,
  matrix: ['orientation'],
  render: ({ orientation }) => (
    <div
      className={cn(
        'flex gap-3 text-md text-neutral',
        orientation === 'horizontal' ? 'w-72 flex-col' : 'h-6 items-center',
      )}
    >
      <span>Customer care basics</span>
      <Separator orientation={orientation} />
      <span>{orientation === 'horizontal' ? 'Product knowledge' : '12 questions'}</span>
    </div>
  ),
  code: (values) => `<Separator${attributes(controls, values, ['orientation'])} />`,
});
