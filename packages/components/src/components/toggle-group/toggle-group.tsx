'use client';

import * as Sdk from '@ui-sdk/react/toggle';
import type { ComponentProps } from 'react';

import { ToggleSegmentContext } from '#/components/toggle/toggle.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { toggleGroupStyles } from './toggle-group.styles.js';

// Its controller, ui-sdk's: sets the pressed values from outside.
export { createToggleGroupController } from '@ui-sdk/react/toggle';
export type { ToggleGroupController } from '@ui-sdk/react/toggle';

export type ToggleGroupProps<Value extends string = string> = Loose<
  ComponentProps<typeof Sdk.ToggleGroup<Value>>
> &
  VariantProps<typeof toggleGroupStyles>;

/**
 * Toggles that belong together, on ui-sdk; `Value` is inferred from `value`, `defaultValue`
 * or `onValueChange`.
 *
 * `segmented` (the default): one control whose Toggles are its segments, one choice always
 * made, so the pressed one can't be unpressed (`deselectable={false}`): the views of a list.
 * A form's choice in that look is a SegmentedControl, a radio group.
 *
 * `separate`: a row of toggle buttons, any pressed or none, each unpressed by another press;
 * with `multiple` several at once, as a toolbar's bold, italic and underline:
 *
 * ```tsx
 * <ToggleGroup variant="separate" multiple aria-label="Text style">
 *   <Toggle value="bold" aria-label="Bold"><BoldIcon /></Toggle>
 *   …
 * </ToggleGroup>
 * ```
 */
export function ToggleGroup<Value extends string = string>({
  variant = 'segmented',
  className,
  deselectable = variant === 'separate',
  ...props
}: ToggleGroupProps<Value>) {
  return (
    <ToggleSegmentContext value={variant === 'segmented'}>
      <Sdk.ToggleGroup<Value>
        deselectable={deselectable}
        className={mergeClass(toggleGroupStyles({ variant }), className)}
        {...defined(props)}
      />
    </ToggleSegmentContext>
  );
}
