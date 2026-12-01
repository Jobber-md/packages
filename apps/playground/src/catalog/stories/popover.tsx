import { Button } from '@jobber-space/components/button';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@jobber-space/components/popover';

import { attributes, boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  side: options(['bottom', 'top', 'left', 'right']),
  align: options(['center', 'start', 'end']),
  close: boolean(true),
  title: text('Recommended materials'),
};

export const popoverStory = defineStory({
  slug: 'popover',
  name: 'Popover',
  category: 'overlays',
  about:
    'A panel against its button: more about something, or a few controls, without leaving the page',
  module: '@jobber-space/components/popover',
  imports:
    'Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger',
  controls,
  render: ({ side, align, close, title }) => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" tone="neutral" />}>
        Before the retake
      </PopoverTrigger>
      <PopoverContent side={side} align={align} className="flex w-64 flex-col gap-1">
        <PopoverTitle>{title}</PopoverTitle>
        <PopoverDescription>
          Read chapter 3 of the call script before the retake.
        </PopoverDescription>
        {close && (
          <PopoverClose render={<Button size="sm" className="mt-3 self-end" />}>
            Got it
          </PopoverClose>
        )}
      </PopoverContent>
    </Popover>
  ),
  code: (values) =>
    `<Popover>\n  <PopoverTrigger render={<Button variant="outline" tone="neutral" />}>Before the retake</PopoverTrigger>\n  <PopoverContent${attributes(controls, values, ['side', 'align'])}>\n    <PopoverTitle>${values.title}</PopoverTitle>\n    <PopoverDescription>Read chapter 3 of the call script before the retake.</PopoverDescription>${values.close ? '\n    <PopoverClose render={<Button size="sm" />}>Got it</PopoverClose>' : ''}\n  </PopoverContent>\n</Popover>`,
});
