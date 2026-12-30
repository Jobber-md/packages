'use client';

import * as Headless from '@ui-sdk/react/segmented-control';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Given, Loose } from '#/sdk/loose.js';

import type { SegmentedControlSize } from './segmented-control-variants.js';

export { createSegmentedControlController } from '@ui-sdk/react/segmented-control';
export type {
  SegmentedControlController,
  SegmentedControlOrientation,
  SegmentedControlValueChangeReason,
} from '@ui-sdk/react/segmented-control';

type HeadlessRootProps<Value extends string> = ComponentProps<
  typeof Headless.SegmentedControl<Value>
>;

export type SegmentedControlProps<Value extends string = string> = Loose<
  HeadlessRootProps<Value>
> & {
  /** The whole control's height: 36 px without one, beside a field or a button, 28 (`sm`) or 40 (`lg`). */
  size?: Given<SegmentedControlSize>;
};

/**
 * The root; `Value` is inferred from `value`, `defaultValue` or `onValueChange`.
 *
 * On ui-sdk: one choice of a few, a radio group drawn as a row of buttons. One tab stop;
 * the arrow keys move and check, as in any radio group (swapped right to left). Each item
 * renders a hidden native radio, so with a `name` the value submits with its form.
 *
 * ```tsx
 * <SegmentedControl aria-label="View" value={view} onValueChange={setView}>
 *   <SegmentedControlIndicator />
 *   <SegmentedControlItem value="list">List</SegmentedControlItem>
 *   <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
 * </SegmentedControl>
 * ```
 *
 * Name it with `aria-label`, or put it in a Field whose FieldLabel names it. The size goes
 * on the root (`data-size`); its items read it from there, in CSS (segmented-control.css). The indicator is the checked item's surface,
 * sliding between items. An item with only an icon takes an `aria-label`.
 */
export function SegmentedControl<Value extends string = string>({
  size,
  ...props
}: SegmentedControlProps<Value>) {
  return <Headless.SegmentedControl<Value> {...defined(props)} data-size={size} />;
}

type HeadlessItemProps = ComponentProps<typeof Headless.SegmentedControlItem>;

export type SegmentedControlItemProps = Loose<Omit<HeadlessItemProps, 'value'>> &
  Pick<HeadlessItemProps, 'value'>;

export function SegmentedControlItem(props: SegmentedControlItemProps) {
  return <Headless.SegmentedControlItem {...defined(props)} />;
}

type HeadlessIndicatorProps = ComponentProps<typeof Headless.SegmentedControlIndicator>;

/** The checked item's surface, from the `--segmented-control-indicator-*` variables ui-sdk measures. */
export function SegmentedControlIndicator(props: Loose<HeadlessIndicatorProps>) {
  return <Headless.SegmentedControlIndicator {...defined(props)} />;
}
