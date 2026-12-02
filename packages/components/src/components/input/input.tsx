'use client';

import * as Sdk from '@ui-sdk/react/input';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { inputStyles } from './input.styles.js';

type SdkInputProps = ComponentProps<typeof Sdk.Input>;

export type InputProps = Loose<SdkInputProps>;

/**
 * On ui-sdk: a native `<input>`, wired to the Field it's in (its label, description, error
 * and `aria-invalid`; `data-invalid` for the styles). `value` and `onValueChange(value,
 * details)` control it; a native `onChange` still works. Its `data-slot` is `input`.
 */
export function Input({ className, ...props }: InputProps) {
  return <Sdk.Input {...defined(props)} className={mergeClass(inputStyles(), className)} />;
}
