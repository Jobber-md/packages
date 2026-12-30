import { Avatar, AvatarFallback } from '@jobber-space/components/avatar';
import {
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardTrigger,
} from '@jobber-space/components/hover-card';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  side: options(['bottom', 'top', 'left', 'right']),
  align: options(['center', 'start', 'end']),
  avatar: boolean(true),
  arrow: boolean(),
};

export const hoverCardStory = defineStory({
  slug: 'hover-card',
  name: 'HoverCard',
  category: 'overlays',
  about: 'A preview of what a link points to, while the pointer rests on it or the focus stays',
  module: '@jobber-space/components/hover-card',
  imports: 'HoverCard, HoverCardArrow, HoverCardContent, HoverCardTrigger',
  controls,
  render: ({ side, align, avatar, arrow }) => (
    <div className="text-md text-neutral">
      Assigned by{' '}
      <HoverCard>
        <HoverCardTrigger href="#top" className="font-medium text-primary hover:underline">
          Maria Popescu
        </HoverCardTrigger>
        <HoverCardContent side={side} align={align} className="flex gap-3">
          {arrow && <HoverCardArrow />}
          {avatar && (
            <Avatar>
              <AvatarFallback>MP</AvatarFallback>
            </Avatar>
          )}
          <div className="flex flex-col gap-0.5">
            <span className="text-md font-medium text-neutral">Maria Popescu</span>
            <span className="text-sm text-neutral-muted">Trainer · Customer care</span>
            <span className="text-sm text-neutral-muted">12 groups, 148 people</span>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  ),
  code: (values) =>
    `<HoverCard>\n  <HoverCardTrigger render={<Link href="/people/42" />}>Maria Popescu</HoverCardTrigger>\n  <HoverCardContent${attributes(controls, values, ['side', 'align'])}>\n${values.arrow ? '    <HoverCardArrow />\n' : ''}${values.avatar ? '    <Avatar>…</Avatar>\n' : ''}    …\n  </HoverCardContent>\n</HoverCard>`,
});
