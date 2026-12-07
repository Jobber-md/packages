import { Button } from '@jobber-space/components/button';
import {
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverCloseButton,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@jobber-space/components/popover';

import { attributes, boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  side: options(['bottom', 'top', 'left', 'right']),
  align: options(['center', 'start', 'end']),
  close: boolean(true),
  closeButton: boolean(),
  arrow: boolean(),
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
    'Popover, PopoverArrow, PopoverClose, PopoverCloseButton, PopoverContent, PopoverDescription, PopoverFooter, PopoverHeader, PopoverTitle, PopoverTrigger',
  controls,
  render: ({ side, align, close, closeButton, title, arrow }) => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" tone="neutral" />}>
        Before the retake
      </PopoverTrigger>
      <PopoverContent side={side} align={align} className="w-64">
        {arrow && <PopoverArrow />}
        <PopoverHeader>
          <PopoverTitle>{title}</PopoverTitle>
          <PopoverDescription>
            Read chapter 3 of the call script before the retake.
          </PopoverDescription>
        </PopoverHeader>
        {close && (
          <PopoverFooter>
            <PopoverClose render={<Button size="sm" />}>Got it</PopoverClose>
          </PopoverFooter>
        )}
        {closeButton && <PopoverCloseButton />}
      </PopoverContent>
    </Popover>
  ),
  code: (values) =>
    `<Popover>\n  <PopoverTrigger render={<Button variant="outline" tone="neutral" />}>Before the retake</PopoverTrigger>\n  <PopoverContent${attributes(controls, values, ['side', 'align'])}>${values.arrow ? '\n    <PopoverArrow />' : ''}\n    <PopoverHeader>\n      <PopoverTitle>${values.title}</PopoverTitle>\n      <PopoverDescription>Read chapter 3 of the call script before the retake.</PopoverDescription>\n    </PopoverHeader>${values.close ? '\n    <PopoverFooter>\n      <PopoverClose render={<Button size="sm" />}>Got it</PopoverClose>\n    </PopoverFooter>' : ''}${values.closeButton ? '\n    <PopoverCloseButton />' : ''}\n  </PopoverContent>\n</Popover>`,
});
