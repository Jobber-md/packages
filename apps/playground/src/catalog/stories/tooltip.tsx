import { InfoIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { IconButton } from '@jobber-space/components/icon-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

import { attributes, boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  side: options(['top', 'bottom', 'left', 'right']),
  icon: boolean(),
  content: text('Passing score is 70%'),
};

export const tooltipStory = defineStory({
  slug: 'tooltip',
  name: 'Tooltip',
  category: 'overlays',
  about: 'A short line on hover and focus: an icon button’s name, or a word more about a button',
  module: '@jobber-space/components/tooltip',
  imports: 'Tooltip, TooltipContent, TooltipTrigger',
  controls,
  matrix: ['icon'],
  render: ({ side, icon, content }) =>
    icon ? (
      <Tooltip type="label">
        <TooltipTrigger render={<IconButton aria-label={content} />}>
          <InfoIcon aria-hidden />
        </TooltipTrigger>
        <TooltipContent side={side}>{content}</TooltipContent>
      </Tooltip>
    ) : (
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" tone="neutral" />}>
          Start the test
        </TooltipTrigger>
        <TooltipContent side={side}>{content}</TooltipContent>
      </Tooltip>
    ),
  code: (values) =>
    values.icon
      ? `<Tooltip type="label">\n  <TooltipTrigger render={<IconButton aria-label="${values.content}" />}>\n    <InfoIcon aria-hidden />\n  </TooltipTrigger>\n  <TooltipContent${attributes(controls, values, ['side'])}>${values.content}</TooltipContent>\n</Tooltip>`
      : `<Tooltip>\n  <TooltipTrigger render={<Button variant="outline" tone="neutral" />}>Start the test</TooltipTrigger>\n  <TooltipContent${attributes(controls, values, ['side'])}>${values.content}</TooltipContent>\n</Tooltip>`,
});
