import { InfoIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from '@jobber-space/components/tooltip';

import { attributes, boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  side: options(['top', 'bottom', 'left', 'right']),
  arrow: boolean(),
  icon: boolean(),
  content: text('Passing score is 70%'),
  // The button can't run now: it stays focusable, and the tooltip says why.
  disabled: boolean(),
  reason: text('Answer every question first.'),
};

export const tooltipStory = defineStory({
  slug: 'tooltip',
  name: 'Tooltip',
  category: 'overlays',
  about:
    'A short line on hover and focus: an icon button’s name, a word more about a button, or why it can’t run now',
  module: '@jobber-space/components/tooltip',
  imports: 'Tooltip, TooltipArrow, TooltipContent, TooltipTrigger',
  controls,
  render: ({ side, arrow, icon, content, disabled, reason }) =>
    icon ? (
      // An icon button's tooltip is its name while it can run, the reason while it can't.
      <Tooltip type={disabled ? 'description' : 'label'}>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              tone="neutral"
              aria-label={content}
              disabled={disabled}
              focusableWhenDisabled
            />
          }
        >
          <InfoIcon aria-hidden />
        </TooltipTrigger>
        <TooltipContent side={side}>
          {arrow && <TooltipArrow />}
          {disabled ? reason : content}
        </TooltipContent>
      </Tooltip>
    ) : (
      <Tooltip>
        <TooltipTrigger
          render={
            <Button variant="outline" tone="neutral" disabled={disabled} focusableWhenDisabled />
          }
        >
          Start the test
        </TooltipTrigger>
        <TooltipContent side={side}>
          {arrow && <TooltipArrow />}
          {disabled ? reason : content}
        </TooltipContent>
      </Tooltip>
    ),
  code: (values) => {
    const side = attributes(controls, values, ['side']);
    const tip = `${values.arrow ? '<TooltipArrow />' : ''}${values.disabled ? values.reason : values.content}`;
    const state = values.disabled ? ' disabled focusableWhenDisabled' : '';

    return values.icon
      ? `<Tooltip type=${values.disabled ? "{disabled ? 'description' : 'label'}" : '"label"'}>\n  <TooltipTrigger render={<Button variant="ghost" tone="neutral" aria-label="${values.content}"${state} />}>\n    <InfoIcon aria-hidden />\n  </TooltipTrigger>\n  <TooltipContent${side}>${tip}</TooltipContent>\n</Tooltip>`
      : `<Tooltip>\n  <TooltipTrigger render={<Button variant="outline" tone="neutral"${state} />}>Start the test</TooltipTrigger>\n  <TooltipContent${side}>${tip}</TooltipContent>\n</Tooltip>`;
  },
});
