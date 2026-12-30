'use client';

import * as Headless from '@ui-sdk/react/toggle';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Given, Loose } from '#/sdk/loose.js';

import type { ToggleGroupVariant } from './toggle-group-variants.js';

// Its controller, ui-sdk's: sets the pressed values from outside.
export { createToggleGroupController } from '@ui-sdk/react/toggle';
export type { ToggleGroupController } from '@ui-sdk/react/toggle';

export type ToggleGroupProps<Value extends string = string> = Loose<
  ComponentProps<typeof Headless.ToggleGroup<Value>>
> & {
  /**
   * How it looks alone: `segmented`, one control of segments (the theme's look without one), or
   * `separate`, a row of toggle buttons. Whether a choice can be taken back is `deselectable`.
   */
  variant?: Given<ToggleGroupVariant>;
};

/**
 * Toggles that belong together, on ui-sdk; `Value` is inferred from `value`, `defaultValue`
 * or `onValueChange`.
 *
 * One choice, always made: the pressed one can't be unpressed, as the views of a list, unless the
 * group is `deselectable`. A form's choice in that look is a SegmentedControl, a radio group. With
 * `multiple` any number is pressed, none too, each unpressed by another press, as a toolbar's
 * bold, italic and underline:
 *
 * ```tsx
 * <ToggleGroup variant="separate" multiple aria-label="Text style">
 *   <Toggle value="bold" aria-label="Bold"><BoldIcon /></Toggle>
 *   …
 * </ToggleGroup>
 * ```
 *
 * `variant` is its look and nothing more, in CSS (toggle-group.css, by `data-variant`): its toggles
 * read it from there.
 */
export function ToggleGroup<Value extends string = string>({
  variant,
  deselectable = false,
  ...props
}: ToggleGroupProps<Value>) {
  return (
    <Headless.ToggleGroup<Value>
      deselectable={deselectable}
      {...defined(props)}
      data-variant={variant}
    />
  );
}
