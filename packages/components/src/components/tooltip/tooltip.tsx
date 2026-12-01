'use client';

import * as Sdk from '@ui-sdk/react/tooltip';
import type { ComponentProps } from 'react';

import { mergeClass } from '#/utils/cn.js';

import { tooltipStyles } from './tooltip.styles.js';

/*
 * On ui-sdk: no provider (tooltips group by themselves: once one is open, the next opens at
 * once) and no portal or positioner. The content is the tooltip itself, in place next to its
 * trigger and shown in the browser's top layer. It is in the page from the start, hidden, and
 * names or describes its trigger: give `type="label"` on the Tooltip when the trigger's own
 * name says the same (an IconButton's `aria-label`), or a screen reader hears it twice; a
 * trigger with visible text keeps the default, a description.
 *
 *   <Tooltip type="label">
 *     <TooltipTrigger render={<IconButton aria-label={label} />}>
 *       <TrashIcon aria-hidden />
 *     </TooltipTrigger>
 *     <TooltipContent>{label}</TooltipContent>
 *   </Tooltip>
 */

const styles = tooltipStyles();

export {
  createTooltipController,
  Tooltip,
  TooltipArrow,
  type TooltipController,
  type TooltipProps,
  TooltipTrigger,
} from '@ui-sdk/react/tooltip';

/**
 * The tooltip: 6px off the trigger, 8px clear of the viewport edges. Placement props
 * (side, align, sideOffset) and `className` go to it; its children can be a function of
 * its state, which carries a shared tooltip's `payload`.
 */
export function TooltipContent<Payload = unknown>({
  className,
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof Sdk.TooltipContent<Payload>>) {
  return (
    <Sdk.TooltipContent<Payload>
      className={mergeClass(styles.content(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...props}
    />
  );
}
