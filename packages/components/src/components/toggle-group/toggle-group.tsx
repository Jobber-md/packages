'use client';

import * as Headless from '@ui-sdk/react/toggle';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

// Its controller, ui-sdk's: sets the pressed values from outside.
export { createToggleGroupController } from '@ui-sdk/react/toggle';
export type { ToggleGroupController } from '@ui-sdk/react/toggle';

export type ToggleGroupProps<Value extends string = string> = Loose<
  ComponentProps<typeof Headless.ToggleGroup<Value>>
> &
  Look<'toggle-group'>;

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
 * `variant` is its look and nothing more, in the app's CSS, by `data-variant`: its toggles
 * read it from there.
 */
export function ToggleGroup<Value extends string = string>({
  deselectable = false,
  ...props
}: ToggleGroupProps<Value>) {
  return (
    <Headless.ToggleGroup<Value>
      deselectable={deselectable}
      {...defined(withLook('toggle-group', props))}
    />
  );
}
