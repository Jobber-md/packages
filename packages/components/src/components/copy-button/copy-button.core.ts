import { announce, definePrimitive } from '@ui-sdk/core';
import type { PrimitiveContext } from '@ui-sdk/core';

export interface CopyButtonOptions {
  /** What a press puts on the clipboard. */
  text?: string | undefined;
  /** Once it's on the clipboard. */
  onCopy?: ((text: string) => void) | undefined;
  /** When the browser refused the clipboard (no permission, an insecure page): selecting by hand still works. */
  onError?: ((error: unknown) => void) | undefined;
  /** What a screen reader hears once it's copied: "Copied" by default. */
  copiedMessage?: string | undefined;
}

function initialState() {
  return { copied: false };
}

type CopyButtonState = ReturnType<typeof initialState>;

/* How long the button says it's copied before it offers to copy again. */
const copiedFor = 2000;

function createApi(context: PrimitiveContext<CopyButtonOptions, CopyButtonState, string>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let text = context.options().text;

  context.onDestroy(() => clearTimeout(timer));

  // New text isn't copied yet.
  context.onOptions((options) => {
    if (options.text !== text) {
      text = options.text;
      clearTimeout(timer);
      context.store.set({ copied: false });
    }
  });

  return {
    async copy() {
      const { text: current = '', onCopy, onError, copiedMessage } = context.options();

      try {
        await navigator.clipboard.writeText(current);
      } catch (error) {
        onError?.(error);

        return;
      }

      clearTimeout(timer);
      context.store.set({ copied: true });
      announce(copiedMessage ?? 'Copied');
      onCopy?.(current);
      timer = setTimeout(() => context.store.set({ copied: false }), copiedFor);
    },
  };
}

/**
 * A button that puts a text on the clipboard: ui-sdk's own example of a primitive, with the
 * screen reader told it's done and the "copied" state going back after two seconds.
 * copy-button.tsx renders it. A press with the keyboard copies as one with a pointer.
 */
export const copyButton = definePrimitive({
  name: 'copy-button',
  options: {
    text: 'string',
    onCopy: 'callback',
    onError: 'callback',
    copiedMessage: 'string',
  },
  state: initialState,
  api: createApi,
  agent: { actions: ['copy'] },
  slots: (slot) => ({
    root: slot<object, { copied: boolean }>({
      state: (state) => ({ copied: state.copied }),
      attrs: (state) => ({ type: 'button', 'data-copied': state.copied ? '' : undefined }),
      press: ({ api }) => {
        void api.copy();
      },
    }),
  }),
});
