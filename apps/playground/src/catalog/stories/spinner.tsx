import { Button } from '@jobber-space/components/button';
import { Spinner } from '@jobber-space/components/spinner';
import { cn } from '@jobber-space/components/utils';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: options(['md', 'sm', 'lg']),
  colour: options(['current', 'primary']),
  button: boolean(),
};

/** No recipe variants: the size and the colour are classes. */
const sizes = { sm: 'size-icon-sm', md: '', lg: 'size-icon-lg' } as const;

function spinnerClass(size: keyof typeof sizes, colour: string) {
  return cn(sizes[size], colour === 'primary' && 'text-primary');
}

export const spinnerStory = defineStory({
  slug: 'spinner',
  name: 'Spinner',
  category: 'feedback',
  about: 'Work in progress, decorative: the text beside it says what is happening',
  module: '@jobber-space/components/spinner',
  imports: 'Spinner',
  controls,
  compact: true,
  matrix: ['size', 'colour'],
  render: ({ size, colour, button }) =>
    button ? (
      <Button disabled>
        <Spinner className={spinnerClass(size, colour) || undefined} />
        Saving
      </Button>
    ) : (
      <Spinner className={spinnerClass(size, colour) || undefined} />
    ),
  code: (values) => {
    const className = spinnerClass(values.size, values.colour);
    const spinner = `<Spinner${className ? ` className="${className}"` : ''} />`;

    return values.button ? `<Button disabled>\n  ${spinner}\n  Saving\n</Button>` : spinner;
  },
});
