'use client';

import { useState } from 'react';

import { useStore } from '#/utils/store.js';

import { createCopier } from './copier.js';
import type { Copy, UseCopyOptions } from './copier.js';

export type { Copy, UseCopyOptions } from './copier.js';

export interface UseCopyResult {
  /** True for two seconds after a text is copied. */
  copied: boolean;
  copy: Copy;
}

/**
 * A text put on the clipboard, for a copy button of the app's own: `copied` is true for two seconds,
 * for its icon and its text, and a screen reader hears "Copied" (`copiedMessage`). The button, its
 * icons and its tooltip are the app's.
 *
 * ```tsx
 * const { copied, copy } = useCopy({ onError: () => toast.error('Not copied') });
 *
 * <Button onClick={() => copy(link)}>
 *   {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
 *   {copied ? 'Copied' : 'Copy the link'}
 * </Button>
 * ```
 *
 * A text the server gives on the press is passed as its promise, not awaited first, or Safari
 * refuses the clipboard; the Button is pending until it's there: `onClick={() => copy(createLink())}`.
 *
 * In a tooltip, `closeOnPress={false}` and `open={open || copied}` keep it there to say "Copied", on
 * a touch screen too. Where the text may change within the two seconds (a key made anew), the button
 * takes `key={text}`: the new one isn't copied yet.
 */
export function useCopy(options: UseCopyOptions = {}): UseCopyResult {
  // Nothing to stop on unmount: a timer that ends later changes a store no one reads.
  const [copier] = useState(createCopier);
  const copied = useStore(copier.copied, (value) => value);

  function copy(text: string): void;
  function copy(text: Promise<string>): Promise<void>;
  function copy(text: string | Promise<string>): Promise<void> | undefined {
    const done = copier.copy(text, options);

    // A text at hand is there at once: a promise would flash the button's spinner.
    return typeof text === 'string' ? undefined : done;
  }

  return { copied, copy };
}
