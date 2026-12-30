'use client';

import * as Headless from '@ui-sdk/react/input';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Given, Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';

import type { InputGroupSize, InputGroupVariant } from './input-group-variants.js';

type HeadlessInputGroupProps = ComponentProps<typeof Headless.InputGroup>;

export type InputGroupProps = Loose<HeadlessInputGroupProps> & {
  /** Where the group sits: the page without one, or the brand's strip (`brand`). */
  variant?: Given<InputGroupVariant>;
  /** A control's height, or small (`sm`), or `lg`: a page's own large search. */
  size?: Given<InputGroupSize>;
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
 * the group's `data-variant` and `data-size`: `variant="brand"` on the brand's strip,
 * `size="lg"` for a page's own large search (`<InputGroup variant="brand" size="lg">`).
 */
export function InputGroup({ variant, size, ...props }: InputGroupProps) {
  return <Headless.InputGroup {...defined(props)} data-variant={variant} data-size={size} />;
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
