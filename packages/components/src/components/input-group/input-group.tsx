'use client';

import * as Headless from '@ui-sdk/react/input';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';

import type { InputGroupSize, InputGroupSurface } from './input-group-variants.js';

type HeadlessInputGroupProps = ComponentProps<typeof Headless.InputGroup>;

export type InputGroupProps = Loose<HeadlessInputGroupProps> & {
  /** Where the group sits: the page (the default) or the brand's strip. */
  surface?: InputGroupSurface | undefined;
  /** A control's height, small or the default (`md`), or `lg`: a page's own large search. */
  size?: InputGroupSize | undefined;
};

/**
 * An input with something inside its frame: an icon, a unit, a button. On ui-sdk: the group
 * shows the input's focus, and a press on its text or icons focuses the input. Its
 * `data-slot` is `input-group` and the input's `input-group-input`, whatever a caller passes.
 *
 * ```tsx
 * <InputGroup className="sm:w-64">
 *   <InputGroupAddon><SearchIcon aria-hidden /></InputGroupAddon>
 *   <InputGroupInput type="search" aria-label="…" />
 *   <InputGroupButton aria-label="…"><XIcon aria-hidden /></InputGroupButton>
 * </InputGroup>
 * ```
 *
 * The look goes on the group, and its parts take it from there in CSS (input-group.css), by
 * the group's `data-surface` and `data-size`: `surface="brand"` on the brand's strip,
 * `size="lg"` for a page's own large search (`<InputGroup surface="brand" size="lg">`).
 */
export function InputGroup({ surface = 'page', size = 'md', ...props }: InputGroupProps) {
  return <Headless.InputGroup {...defined(props)} data-surface={surface} data-size={size} />;
}

export function InputGroupAddon(props: ComponentProps<'span'>) {
  return <span data-slot="input-group-addon" {...props} />;
}

type HeadlessInputProps = ComponentProps<typeof Headless.Input>;

export function InputGroupInput({ render, ...props }: Loose<HeadlessInputProps>) {
  return (
    <Headless.Input
      {...defined(props)}
      // ui-sdk's slot is `input`, Input's too: the element takes ours (sdk/with-slot.ts).
      render={withSlot('input-group-input', 'input', render)}
    />
  );
}

export function InputGroupButton({ type = 'button', ...props }: ComponentProps<'button'>) {
  return <button data-slot="input-group-button" type={type} {...props} />;
}
