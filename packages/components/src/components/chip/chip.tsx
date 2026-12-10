'use client';

import * as Sdk from '@ui-sdk/react/toggle';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';
import { cn, mergeClass } from '#/utils/cn.js';
import { variantCache } from '#/utils/variant-cache.js';

import { chipStyles } from './chip.styles.js';
import type { ChipStyles } from './chip.styles.js';

/** One look's styles, made once and kept, so a group's re-render doesn't re-render its chips. */
const lookOf = variantCache(chipStyles);

const ChipLookContext = createContext(lookOf());

export type ChipGroupProps<Value extends string = string> = Loose<
  ComponentProps<typeof Sdk.ToggleGroup<Value>>
> &
  ChipStyles;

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
 * goes on the group; its chips read it from there. On the brand's strip:
 * `<ChipGroup variant="subtle" tone="primary">`. An icon before the label takes its size
 * from the chip.
 */
export function ChipGroup<Value extends string = string>({
  variant,
  tone,
  size,
  deselectable = false,
  className,
  render,
  ...props
}: ChipGroupProps<Value>) {
  const look = lookOf({ variant, tone, size });

  return (
    <ChipLookContext value={look}>
      <Sdk.ToggleGroup<Value>
        deselectable={deselectable}
        {...defined(props)}
        className={mergeClass(look.group(), className)}
        // ui-sdk's slots are ToggleGroup's and Toggle's: the elements take ours (sdk/with-slot.ts).
        render={withSlot('chip-group', 'div', render)}
      />
    </ChipLookContext>
  );
}

type SdkChipProps = ComponentProps<typeof Sdk.Toggle>;

// `value` stays strict: inside a group a chip needs one.
export type ChipProps = Loose<Omit<SdkChipProps, 'value'>> & Pick<SdkChipProps, 'value'>;

/** A chip: its label, then an optional ChipCount. Inside a group it needs a `value`. */
export function Chip({ className, render, ...props }: ChipProps) {
  const look = use(ChipLookContext);

  return (
    <Sdk.Toggle
      {...defined(props)}
      className={mergeClass(look.chip(), className)}
      render={withSlot('chip', 'button', render)}
    />
  );
}

/** How many things the chip stands for: quieter than the label until it's pressed. */
export function ChipCount({ className, ...props }: ComponentProps<'span'>) {
  const look = use(ChipLookContext);

  return <span data-slot="chip-count" className={cn(look.count(), className)} {...props} />;
}
