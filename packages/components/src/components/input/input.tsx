'use client';

import * as Headless from '@ui-sdk/react/input';
import type { ComponentProps } from 'react';

import type { ControlSize } from '#/components/input/control-size.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

// Its controller, ui-sdk's: sets the value or focuses it from outside.
export { createInputController } from '@ui-sdk/react/input';
export type { InputController } from '@ui-sdk/react/input';

type HeadlessInputProps = ComponentProps<typeof Headless.Input>;

export type InputProps = Loose<Omit<HeadlessInputProps, 'size'>> & {
  /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
  size?: ControlSize | undefined;
};

/**
 * On ui-sdk: a native `<input>`, wired to the Field it's in (its label, description, error
 * and `aria-invalid`; `data-invalid` for the styles). `value` and `onValueChange(value,
 * details)` control it; a native `onChange` still works. Its `data-slot` is `input`; its look is
 * CSS (shared/control.css), by `data-size`.
 */
export function Input({ size = 'md', ...props }: InputProps) {
  return <Headless.Input {...defined(props)} data-size={size} />;
}
