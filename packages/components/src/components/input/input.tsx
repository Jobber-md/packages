'use client';

import * as Headless from '@ui-sdk/react/input';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

// Its controller, ui-sdk's: sets the value or focuses it from outside.
export { createInputController } from '@ui-sdk/react/input';
export type { InputController } from '@ui-sdk/react/input';

type HeadlessInputProps = ComponentProps<typeof Headless.Input>;

export type InputProps = Loose<Omit<HeadlessInputProps, 'size'>> & Look<'input'>;

/**
 * On ui-sdk: a native `<input>`, wired to the Field it's in (its label, description, error
 * and `aria-invalid`; `data-invalid` for the styles). `value` and `onValueChange(value,
 * details)` control it; a native `onChange` still works. Its `data-slot` is `input`; its look is
 * the app's CSS, by `data-size`.
 */
export function Input(props: InputProps) {
  return <Headless.Input {...defined(withLook(props))} />;
}
