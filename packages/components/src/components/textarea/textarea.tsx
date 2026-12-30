'use client';

import * as Headless from '@ui-sdk/react/textarea';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

// Its controller, ui-sdk's: sets the value or focuses it from outside.
export { createInputController } from '@ui-sdk/react/textarea';
export type { InputController } from '@ui-sdk/react/textarea';

type HeadlessTextareaProps = ComponentProps<typeof Headless.Textarea>;

export type TextareaProps = Loose<HeadlessTextareaProps> & Look<'textarea'>;

/**
 * On ui-sdk: a native `<textarea>`, wired to the Field it's in like Input (`value`,
 * `onValueChange(value, details)`). It grows and shrinks with its text (`autoResize`, on
 * here unless turned off): `field-sizing: content` where the browser has it, measured
 * elsewhere, from its `min-height` (a taller one: `min-h-32`) with no maximum. Enter adds a
 * line; `submitShortcut` makes Enter or ⌘/Ctrl+Enter submit. Its `data-slot` is `textarea`; its
 * look is the app's CSS.
 */
export function Textarea({ autoResize = true, ...props }: TextareaProps) {
  return <Headless.Textarea {...defined(withLook(props))} autoResize={autoResize} />;
}
