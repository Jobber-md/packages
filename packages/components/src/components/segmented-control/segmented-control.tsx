'use client';

import * as Sdk from '@ui-sdk/react/segmented-control';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { segmentedControlStyles } from './segmented-control.styles.js';

/*
 * On ui-sdk: one choice of a few, a radio group drawn as a row of buttons. One tab stop;
 * the arrow keys move and check, as in any radio group (swapped right to left). Each item
 * renders a hidden native radio, so with a `name` the value submits with its form.
 *
 *   <SegmentedControl aria-label="View" value={view} onValueChange={setView}>
 *     <SegmentedControlIndicator />
 *     <SegmentedControlItem value="list">List</SegmentedControlItem>
 *     <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
 *   </SegmentedControl>
 *
 * Name it with `aria-label`, or put it in a Field whose FieldLabel names it. The size goes
 * on the root; its items read it from there. The indicator is the checked item's surface,
 * sliding between items. An item with only an icon takes an `aria-label`.
 */

export { createSegmentedControlController } from '@ui-sdk/react/segmented-control';
export type {
  SegmentedControlController,
  SegmentedControlOrientation,
  SegmentedControlValueChangeReason,
} from '@ui-sdk/react/segmented-control';

type SegmentedControlSize = 'sm' | 'md' | 'lg';

const sizes = {
  sm: segmentedControlStyles({ size: 'sm' }),
  md: segmentedControlStyles({ size: 'md' }),
  lg: segmentedControlStyles({ size: 'lg' }),
};

const SegmentedControlSizeContext = createContext<SegmentedControlSize>('md');

type SdkRootProps<Value extends string> = ComponentProps<typeof Sdk.SegmentedControl<Value>>;

export type SegmentedControlProps<Value extends string = string> = Loose<SdkRootProps<Value>> & {
  /** The whole control's height, as a button's: 28, 32 (beside a field or a button) or 36 px. */
  size?: SegmentedControlSize | undefined;
};

/** The root; `Value` is inferred from `value`, `defaultValue` or `onValueChange`. */
export function SegmentedControl<Value extends string = string>({
  size = 'md',
  className,
  ...props
}: SegmentedControlProps<Value>) {
  return (
    <SegmentedControlSizeContext value={size}>
      <Sdk.SegmentedControl<Value>
        {...defined(props)}
        className={mergeClass(sizes[size].root(), className)}
      />
    </SegmentedControlSizeContext>
  );
}

type SdkItemProps = ComponentProps<typeof Sdk.SegmentedControlItem>;

export type SegmentedControlItemProps = Loose<Omit<SdkItemProps, 'value'>> &
  Pick<SdkItemProps, 'value'>;

export function SegmentedControlItem({ className, ...props }: SegmentedControlItemProps) {
  const styles = sizes[use(SegmentedControlSizeContext)];

  return (
    <Sdk.SegmentedControlItem
      {...defined(props)}
      className={mergeClass(styles.item(), className)}
    />
  );
}

type SdkIndicatorProps = ComponentProps<typeof Sdk.SegmentedControlIndicator>;

/** The checked item's surface, from the `--segmented-control-indicator-*` variables ui-sdk measures. */
export function SegmentedControlIndicator({ className, ...props }: Loose<SdkIndicatorProps>) {
  return (
    <Sdk.SegmentedControlIndicator
      {...defined(props)}
      className={mergeClass(sizes.md.indicator(), className)}
    />
  );
}
