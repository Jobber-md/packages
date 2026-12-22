'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { ReactNode } from 'react';

import type { Tone } from '#/styles/tone.js';

import type {
  CopyButtonRounded,
  CopyButtonSize,
  CopyButtonVariant,
} from './copy-button-variants.js';
import { copyButton } from './copy-button.primitive.js';
import type { CopyButtonOptions } from './copy-button.primitive.js';

export type CopyButtonProps = CopyButtonOptions &
  Omit<PartProps<'button', { copied: boolean }>, 'children'> & {
    /** How it looks: the theme's ghost without one. */
    variant?: CopyButtonVariant | undefined;
    /** Its colours: neutral in the theme without one. */
    tone?: Tone | undefined;
    /** How large: the theme's sm, 32 px, without one. */
    size?: CopyButtonSize | undefined;
    /** Its corners (`md`, as without one), or a circle. */
    rounded?: CopyButtonRounded | undefined;
    /** An icon of one's own in place of the theme's, or a function of whether it has just copied. */
    children?: ReactNode | ((state: { copied: boolean }) => ReactNode);
    /** It has no text: what a screen reader calls it, "Copy" by default ("Copy the payload"). */
    'aria-label'?: string | undefined;
  };

/**
 * A text put on the clipboard from an icon button: the icon turns to a check for two seconds
 * and a screen reader hears "Copied" (`copiedMessage`). Where the browser refuses the
 * clipboard, `onError` says so and the text can still be selected by hand.
 *
 * ```tsx
 * <CopyButton text={payload} aria-label="Copy the payload" />
 * ```
 *
 * Its look is CSS (copy-button.css), the icon too, on an empty `copy-button-icon`: a small ghost
 * icon button in the theme, and what `variant`, `tone`, `size` and `rounded` say when given.
 * `data-copied` is on it while it shows the check. Our own primitive (copy-button.primitive.ts): ui-sdk
 * doesn't ship one.
 */
export function CopyButton({
  text,
  onCopy,
  onError,
  copiedMessage,
  variant,
  tone,
  size,
  rounded,
  'aria-label': label = 'Copy',
  children,
  ...props
}: CopyButtonProps) {
  const handle = usePrimitive(copyButton, { text, onCopy, onError, copiedMessage });

  // Its look, read by copy-button.css; apart, as PartProps names no data-* of its own.
  const look = {
    'data-variant': variant,
    'data-tone': tone,
    'data-size': size,
    'data-rounded': rounded,
  };

  return usePart(
    handle,
    'root',
    {},
    {
      ...props,
      'aria-label': label,
      ...look,
      children: children ?? <span data-slot="copy-button-icon" aria-hidden />,
    },
    'button',
  );
}
