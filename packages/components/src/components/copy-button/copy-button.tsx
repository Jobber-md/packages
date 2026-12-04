'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { CheckIcon, CopyIcon } from 'lucide-react';

import { iconButtonStyles } from '#/components/icon-button/icon-button.styles.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { copyButton } from './copy-button.core.js';
import type { CopyButtonOptions } from './copy-button.core.js';

export type CopyButtonProps = CopyButtonOptions &
  Omit<PartProps<'button', { copied: boolean }>, 'children'> &
  Pick<VariantProps<typeof iconButtonStyles>, 'variant' | 'tone' | 'size' | 'rounded'> & {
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
 * An icon button's look (ghost and small by default; `variant`, `tone`, `size`, `rounded`),
 * `data-copied` while it shows the check. Our own primitive (copy-button.core.ts): ui-sdk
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
  rounded,
  className,
  'aria-label': label = 'Copy',
  ...props
}: CopyButtonProps) {
  const handle = usePrimitive(copyButton, { text, onCopy, onError, copiedMessage });

  return usePart(
    handle,
    'root',
    {},
    {
      ...props,
      'aria-label': label,
      className: mergeClass(iconButtonStyles({ variant, tone, size, rounded }), className),
      children: (state: { copied: boolean }) =>
        state.copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />,
    },
    'button',
  );
}
