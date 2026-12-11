'use client';

import * as Headless from '@ui-sdk/react/toggle';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';

import type { ChipSize, ChipTone, ChipVariant } from './chip-variants.js';

export type ChipGroupProps<Value extends string = string> = Loose<
  ComponentProps<typeof Headless.ToggleGroup<Value>>
> & {
  /** How a chip looks before it's pressed: `outline` (the default) or `subtle`. */
  variant?: ChipVariant | undefined;
  /** How a pressed chip stands out: `primary` (the default) or `neutral`. */
  tone?: ChipTone | undefined;
  /** 28 px (`sm`) or 32 px (`md`, the default). */
  size?: ChipSize | undefined;
};

/**
 * The row; `Value` is inferred from `value`, `defaultValue` or `onValueChange`.
 *
 * Chips on ui-sdk's ToggleGroup: a row of round filters, each a button that stays pressed
 * (`aria-pressed`). One tab stop for the row; the arrow keys move along it (swapped right to
 * left) and Enter or Space presses. One choice by default, which pressing it again doesn't
 * undo (`deselectable={false}`): an "All" chip clears the filter. `multiple` for filters
 * that combine. The value is always a list, so a filter in the address maps to it and back.
 *
 * ```tsx
 * <ChipGroup aria-label="Categories" value={[category || 'all']} onValueChange={…}>
 *   <Chip value="all">All<ChipCount>29</ChipCount></Chip>
 *   <Chip value="tests">Tests<ChipCount>5</ChipCount></Chip>
 * </ChipGroup>
 * ```
 *
 * Name the group with `aria-label` or `aria-labelledby`. The look (`variant`, `tone`, `size`)
 * goes on the group (`data-variant`, `data-tone`, `data-size`); its chips read it from there, in
 * CSS (chip.css). On the brand's strip:
 * `<ChipGroup variant="subtle" tone="primary">`. An icon before the label takes its size
 * from the chip.
 */
export function ChipGroup<Value extends string = string>({
  variant = 'outline',
  tone = 'primary',
  size = 'md',
  deselectable = false,
  render,
  ...props
}: ChipGroupProps<Value>) {
  return (
    <Headless.ToggleGroup<Value>
      deselectable={deselectable}
      {...defined(props)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      // ui-sdk's slots are ToggleGroup's and Toggle's: the elements take ours (sdk/with-slot.ts).
      render={withSlot('chip-group', 'div', render)}
    />
  );
}

type HeadlessChipProps = ComponentProps<typeof Headless.Toggle>;

// `value` stays strict: inside a group a chip needs one.
export type ChipProps = Loose<Omit<HeadlessChipProps, 'value'>> & Pick<HeadlessChipProps, 'value'>;

/**
 * A chip: its label, then an optional ChipCount. Inside a group it needs a `value`; outside one
 * it looks as the group's defaults.
 */
export function Chip({ render, ...props }: ChipProps) {
  return <Headless.Toggle {...defined(props)} render={withSlot('chip', 'button', render)} />;
}

/** How many things the chip stands for: quieter than the label until it's pressed. */
export function ChipCount(props: ComponentProps<'span'>) {
  return <span data-slot="chip-count" {...props} />;
}
