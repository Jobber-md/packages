'use client';

import * as Sdk from '@ui-sdk/react/toggle';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { chipStyles } from './chip.styles.js';

/*
 * Chips on ui-sdk's ToggleGroup: a row of round filters, each a button that stays pressed
 * (`aria-pressed`). One tab stop for the row; the arrow keys move along it (swapped right to
 * left) and Enter or Space presses. One choice by default, which pressing it again doesn't
 * undo (`deselectable={false}`): an "All" chip clears the filter. `multiple` for filters
 * that combine. The value is always a list, so a filter in the address maps to it and back.
 *
 *   <ChipGroup aria-label="Categories" value={[category || 'all']} onValueChange={…}>
 *     <Chip value="all">All<ChipCount>29</ChipCount></Chip>
 *     <Chip value="tests">Tests<ChipCount>5</ChipCount></Chip>
 *   </ChipGroup>
 *
 * Name the group with `aria-label` or `aria-labelledby`. The surface and size go on the group;
 * its chips read them from there. An icon before the label takes its size from the chip.
 */

type ChipSurface = 'page' | 'brand';

type ChipSize = 'sm' | 'md';

interface ChipLook {
  surface: ChipSurface;
  size: ChipSize;
}

const styles = {
  page: {
    sm: chipStyles({ surface: 'page', size: 'sm' }),
    md: chipStyles({ surface: 'page', size: 'md' }),
  },
  brand: {
    sm: chipStyles({ surface: 'brand', size: 'sm' }),
    md: chipStyles({ surface: 'brand', size: 'md' }),
  },
};

/** One context value per look, so a group's re-render doesn't re-render its chips. */
const chipLooks: Record<ChipSurface, Record<ChipSize, ChipLook>> = {
  page: { sm: { surface: 'page', size: 'sm' }, md: { surface: 'page', size: 'md' } },
  brand: { sm: { surface: 'brand', size: 'sm' }, md: { surface: 'brand', size: 'md' } },
};

const ChipLookContext = createContext<ChipLook>(chipLooks.page.md);

type SdkGroupProps<Value extends string> = ComponentProps<typeof Sdk.ToggleGroup<Value>>;

export type ChipGroupProps<Value extends string = string> = Loose<SdkGroupProps<Value>> & {
  /** Where the row sits: the grey page (the default) or the brand's strip. */
  surface?: ChipSurface | undefined;
  /** 32 px (the default) or 28 px. */
  size?: ChipSize | undefined;
};

/** The row; `Value` is inferred from `value`, `defaultValue` or `onValueChange`. */
export function ChipGroup<Value extends string = string>({
  surface = 'page',
  size = 'md',
  deselectable = false,
  className,
  ...props
}: ChipGroupProps<Value>) {
  return (
    <ChipLookContext value={chipLooks[surface][size]}>
      <Sdk.ToggleGroup<Value>
        deselectable={deselectable}
        {...defined(props)}
        className={mergeClass(styles[surface][size].group(), className)}
      />
    </ChipLookContext>
  );
}

type SdkChipProps = ComponentProps<typeof Sdk.Toggle>;

export type ChipProps = Loose<Omit<SdkChipProps, 'value'>> & Pick<SdkChipProps, 'value'>;

/** A chip: its label, then an optional ChipCount. Inside a group it needs a `value`. */
export function Chip({ className, ...props }: ChipProps) {
  const { surface, size } = use(ChipLookContext);

  return (
    <Sdk.Toggle
      {...defined(props)}
      className={mergeClass(styles[surface][size].chip(), className)}
    />
  );
}

/** How many things the chip stands for: quieter than the label until it's pressed. */
export function ChipCount({ className, ...props }: ComponentProps<'span'>) {
  const { surface, size } = use(ChipLookContext);

  return <span className={cn(styles[surface][size].count(), className)} {...props} />;
}
