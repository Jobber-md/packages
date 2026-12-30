import { announce } from '@ui-sdk/core';

import { createStore } from '#/utils/store.js';
import type { Store } from '#/utils/store.js';

export interface UseCopyOptions {
  /** Once it's on the clipboard. */
  onCopy?: ((text: string) => void) | undefined;
  /**
   * When the browser refused the clipboard (no permission, an insecure page), or the promise of
   * the text rejected. Without it the error is reported as uncaught, as a Button's press is.
   */
  onError?: ((error: unknown) => void) | undefined;
  /** What a screen reader hears once it's copied: "Copied" by default, nothing for `''`. */
  copiedMessage?: string | undefined;
}

/** Puts a text on the clipboard; for one still on its way, returns a promise a Button waits for. */
export interface Copy {
  (text: string): void;
  (text: Promise<string>): Promise<void>;
}

/** How long it says it's copied before it offers to copy again. */
export const COPIED_FOR = 2000;

/**
 * Called inside the press, before anything is awaited: Safari refuses a write that starts once the
 * press no longer counts as the person's, so a text on its way goes to the clipboard as a promise.
 */
async function write(text: string | Promise<string>): Promise<string> {
  if (typeof text === 'string') {
    await navigator.clipboard.writeText(text);

    return text;
  }

  if (typeof ClipboardItem !== 'function') {
    const value = await text;

    await navigator.clipboard.writeText(value);

    return value;
  }

  const blob = text.then((value) => new Blob([value], { type: 'text/plain' }));

  // The text's own rejection comes first, before the browser's, which doesn't say why.
  const [value] = await Promise.all([
    text,
    navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]),
  ]);

  return value;
}

/** What useCopy does without React: whether it has just copied, and the copying. */
export function createCopier(): {
  copied: Store<boolean>;
  copy: (text: string | Promise<string>, options: UseCopyOptions) => Promise<void>;
} {
  const copied = createStore(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  return {
    copied,
    async copy(text, { onCopy, onError, copiedMessage = 'Copied' }) {
      let value: string;

      try {
        value = await write(text);
      } catch (error) {
        (onError ?? reportError)(error);

        return;
      }

      // Copied again meanwhile: the two seconds start over.
      clearTimeout(timer);
      timer = setTimeout(() => copied.set(false), COPIED_FOR);
      copied.set(true);
      announce(copiedMessage);
      onCopy?.(value);
    },
  };
}
