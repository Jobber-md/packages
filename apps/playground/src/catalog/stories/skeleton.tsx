import { ControlSkeleton, Skeleton, TextSkeleton } from '@jobber-space/components/skeleton';
import { controlSizeStyles, textSkeletonStyles } from '@jobber-space/components/skeleton/styles';

import { attributes, options, variantsOf } from '../controls';
import { defineStory } from '../story';

// Two parts, two recipes, both with a `size`: renamed here, back to `size` in the code.
const controls = {
  part: options(['text', 'control', 'block']),
  textSize: variantsOf(textSkeletonStyles, ['size']).size,
  lines: options(['1', '3']),
  controlSize: variantsOf(controlSizeStyles, ['size']).size,
};

export const skeletonStory = defineStory({
  slug: 'skeleton',
  name: 'Skeleton',
  category: 'feedback',
  about: 'A placeholder while content loads: lines of text, a control, or a block sized by hand',
  module: '@jobber-space/components/skeleton',
  imports: 'ControlSkeleton, Skeleton, TextSkeleton',
  controls,
  matrix: ['part'],
  render: ({ part, textSize, lines, controlSize }) => (
    <div className="w-72" aria-busy>
      {part === 'text' && <TextSkeleton size={textSize} lines={Number(lines)} />}
      {part === 'control' && <ControlSkeleton size={controlSize} />}
      {part === 'block' && <Skeleton className="h-32 w-full" />}
    </div>
  ),
  code: (values) => {
    if (values.part === 'text') {
      return `<TextSkeleton${attributes(controls, values, ['textSize', 'lines'], { textSize: 'size' }).replace(/lines="(\d+)"/, 'lines={$1}')} />`;
    }

    if (values.part === 'control') {
      return `<ControlSkeleton${attributes(controls, values, ['controlSize'], { controlSize: 'size' })} />`;
    }

    return '<Skeleton className="h-32 w-full" />';
  },
});
