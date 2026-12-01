import { Avatar, AvatarFallback } from '@jobber-space/components/avatar';
import { avatarStyles } from '@jobber-space/components/avatar/styles';

import { attributes, text, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(avatarStyles, ['size']),
  name: text('Ana Popescu'),
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
}

export const avatarStory = defineStory({
  slug: 'avatar',
  name: 'Avatar',
  category: 'display',
  about: 'A person’s photo, or their initials while it loads or when there is none',
  module: '@jobber-space/components/avatar',
  imports: 'Avatar, AvatarFallback, AvatarImage',
  controls,
  compact: true,
  matrix: ['size'],
  render: ({ size, name }) => (
    <Avatar size={size}>
      <AvatarFallback>{initials(name)}</AvatarFallback>
    </Avatar>
  ),
  code: (values) =>
    `<Avatar${attributes(controls, values, ['size'])}>\n  <AvatarImage src={photo} alt="" />\n  <AvatarFallback>${initials(values.name)}</AvatarFallback>\n</Avatar>`,
});
