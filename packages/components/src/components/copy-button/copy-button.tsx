'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { CheckIcon, CopyIcon } from 'lucide-react';

import type { IconButtonProps } from '#/components/icon-button/icon-button.js';

import { copyButton } from './copy-button.core.js';
import type { CopyButtonOptions } from './copy-button.core.js';

export type CopyButtonProps = CopyButtonOptions &
  Omit<PartProps<'button', { copied: boolean }>, 'children'> &
  Pick<IconButtonProps, 'variant' | 'tone' | 'size' | 'rounded'> & {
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
 * An icon button's look (ghost and small by default; `variant`, `tone`, `size`, `rounded`), in
 * CSS (copy-button.css), so a `className` of the app's sits above it; `data-copied` while it
 * shows the check. Our own primitive (copy-button.core.ts): ui-sdk
 * doesn't ship one.
 */
export function CopyButton({
  text,
  onCopy,
  onError,
  copiedMessage,
  variant = 'ghost',
  tone = 'neutral',
  size = 'sm',
  rounded = 'md',
  'aria-label': label = 'Copy',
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
      children: (state: { copied: boolean }) =>
        state.copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />,
    },
    'button',
  );
}
