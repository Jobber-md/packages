'use client';

import * as Sdk from '@ui-sdk/react/toggle';
import type { ComponentProps } from 'react';

import { ToggleSegmentContext } from '#/components/toggle/toggle.js';
import { defined } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { toggleGroupStyles } from './toggle-group.styles.js';

// Its controller, ui-sdk's: sets the pressed values from outside.
export { createToggleGroupController } from '@ui-sdk/react/toggle';
export type { ToggleGroupController } from '@ui-sdk/react/toggle';

/**
 * A segmented control on ui-sdk: the Toggles inside take the segment look. One choice,
 * always made: the pressed toggle can't be unpressed (`deselectable={false}`), so
 * `onValueChange` gets one value once any is chosen. `Value` is inferred from `value`,
 * `defaultValue` or `onValueChange`.
 */
export function ToggleGroup<Value extends string = string>({
  className,
  deselectable = false,
  ...props
}: ComponentProps<typeof Sdk.ToggleGroup<Value>>) {
  return (
    <ToggleSegmentContext value>
      <Sdk.ToggleGroup<Value>
        deselectable={deselectable}
        className={mergeClass(toggleGroupStyles(), className)}
        {...defined(props)}
      />
    </ToggleSegmentContext>
  );
}
