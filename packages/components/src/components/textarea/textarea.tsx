'use client';

import * as Sdk from '@ui-sdk/react/textarea';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { textareaStyles } from './textarea.styles.js';

// Its controller, ui-sdk's: sets the value or focuses it from outside.
export { createInputController } from '@ui-sdk/react/textarea';
export type { InputController } from '@ui-sdk/react/textarea';

type SdkTextareaProps = ComponentProps<typeof Sdk.Textarea>;

export type TextareaProps = Loose<SdkTextareaProps>;

/**
 * On ui-sdk: a native `<textarea>`, wired to the Field it's in like Input (`value`,
 * `onValueChange(value, details)`). It grows and shrinks with its text (`autoResize`, on
 * here unless turned off): `field-sizing: content` where the browser has it, measured
 * elsewhere, from its `min-height` (a taller one: `min-h-32`) with no maximum. Enter adds a
 * line; `submitShortcut` makes Enter or ⌘/Ctrl+Enter submit. Its `data-slot` is `textarea`.
 */
export function Textarea({ className, autoResize = true, ...props }: TextareaProps) {
  return (
    <Sdk.Textarea
      {...defined(props)}
      autoResize={autoResize}
      className={mergeClass(textareaStyles(), className)}
    />
  );
}
