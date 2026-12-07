'use client';

import * as Sdk from '@ui-sdk/react/input';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { ControlSize } from '#/styles/recipes.js';
import { mergeClass } from '#/utils/cn.js';

import { inputStyles } from './input.styles.js';

// Its controller, ui-sdk's: sets the value or focuses it from outside.
export { createInputController } from '@ui-sdk/react/input';
export type { InputController } from '@ui-sdk/react/input';

type SdkInputProps = ComponentProps<typeof Sdk.Input>;

export type InputProps = Loose<Omit<SdkInputProps, 'size'>> & {
  /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
  size?: ControlSize | undefined;
};

/**
 * On ui-sdk: a native `<input>`, wired to the Field it's in (its label, description, error
 * and `aria-invalid`; `data-invalid` for the styles). `value` and `onValueChange(value,
 * details)` control it; a native `onChange` still works. Its `data-slot` is `input`.
 */
export function Input({ size, className, ...props }: InputProps) {
  return <Sdk.Input {...defined(props)} className={mergeClass(inputStyles({ size }), className)} />;
}
