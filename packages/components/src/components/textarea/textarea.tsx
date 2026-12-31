'use client';

import { renderElement } from '@ui-sdk/react/primitive';
import { useLayoutEffect, useRef } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';

import { withLook } from '#/sdk/look.js';
import { useTextControl } from '#/utils/text-control.js';
import type { InputState, TextControlProps, TextElement } from '#/utils/text-control.js';
import type { Look } from '#/variants/variant-of.js';

// Its controller: sets the value or focuses it from outside.
export { createInputController } from '#/utils/text-control.js';
export type {
  InputController,
  InputState,
  InputValueChangeDetails,
  InputValueChangeReason,
} from '#/utils/text-control.js';

export type TextareaProps = Omit<TextControlProps<'textarea'>, 'onSubmit'> &
  Look<'textarea'> & {
    /** Grows and shrinks with its text, from its `min-height` to its `max-height`: on by default. */
    autoResize?: boolean | undefined;
    /**
     * Which keys submit: `enter`, with Shift+Enter for a new line, or `mod+enter` (⌘ or Ctrl), with
     * Enter for a new line. Without it, Enter always starts a new line.
     */
    submitShortcut?: 'enter' | 'mod+enter' | undefined;
    /** What the shortcut runs. Without it, the shortcut submits the form around it. */
    onSubmit?: ((value: string, details: { event: Event }) => void) | undefined;
  };

/**
 * A native `<textarea>`, wired to the Field it's in like Input (`value`, `onValueChange(value,
 * details)`), with no ui-sdk part behind it. It grows and shrinks with its text (`autoResize`, on
 * here unless turned off): `field-sizing: content` where the browser has it, measured elsewhere,
 * from its `min-height` with no maximum but its `max-height`. Enter adds a line; `submitShortcut`
 * makes Enter or ⌘/Ctrl+Enter submit. Its `data-slot` is `textarea`; its look is the app's CSS.
 */
export function Textarea({
  autoResize = true,
  submitShortcut,
  onSubmit,
  onKeyDown,
  style,
  render,
  ...props
}: TextareaProps) {
  const { props: own, state, element } = useTextControl<'textarea'>(withLook('textarea', props));

  useMeasuredHeight(element, autoResize);

  const submit = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);

    if (event.defaultPrevented || !submitShortcut || !submits(event, submitShortcut)) {
      return;
    }

    const { form, value } = event.currentTarget;

    // With neither, the key is left alone, so Enter adds a line.
    if (!onSubmit && !form) {
      return;
    }

    event.preventDefault();

    if (onSubmit) {
      onSubmit(value, { event: event.nativeEvent });
    } else {
      form?.requestSubmit();
    }
  };

  return renderElement(
    'textarea',
    {
      ...own,
      style: (current: InputState): CSSProperties => ({
        ...(autoResize && { fieldSizing: 'content' }),
        ...(typeof style === 'function' ? style(current) : style),
      }),
      onKeyDown: submit,
      'data-slot': 'textarea',
    },
    render,
    state,
  );
}

function submits(event: KeyboardEvent, shortcut: 'enter' | 'mod+enter') {
  // An input method's Enter picks a word.
  if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.keyCode === 229) {
    return false;
  }

  const mod = /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? event.metaKey : event.ctrlKey;

  if (shortcut === 'enter') {
    return !event.shiftKey && !mod && !event.altKey;
  }

  return mod && !event.shiftKey;
}

/** Follows the height of the text, for a browser without `field-sizing`; `fit` measures it anew. */
function followHeight(element: TextElement) {
  let width = -1;

  const fit = () => {
    element.style.height = 'auto';

    const borders = element.offsetHeight - element.clientHeight;

    element.style.height = `${element.scrollHeight + borders}px`;
  };

  const observer = new ResizeObserver(([entry]) => {
    // Its own height is no reason to measure again.
    if (entry && entry.contentRect.width !== width) {
      width = entry.contentRect.width;
      fit();
    }
  });

  // After the form has put the default back, and the field has heard of it.
  const onReset = (event: Event) => {
    if (event.target === element.form) {
      setTimeout(() => setTimeout(fit));
    }
  };

  observer.observe(element);
  element.addEventListener('input', fit);
  element.ownerDocument.addEventListener('reset', onReset, true);

  const stop = () => {
    observer.disconnect();
    element.removeEventListener('input', fit);
    element.ownerDocument.removeEventListener('reset', onReset, true);
    element.style.removeProperty('height');
  };

  return { fit, stop };
}

/** The height of the text where CSS doesn't do it: Firefox before 152, Safari before 26.2. */
function useMeasuredHeight(find: () => TextElement | null, autoResize: boolean) {
  const followed = useRef<ReturnType<typeof followHeight>>(null);

  useLayoutEffect(() => {
    const element = find();

    if (!element || !autoResize || CSS.supports('field-sizing', 'content')) {
      return undefined;
    }

    const following = followHeight(element);

    followed.current = following;

    return () => {
      following.stop();
      followed.current = null;
    };
  }, [find, autoResize]);

  // With every render: the owner may have given it another value.
  useLayoutEffect(() => followed.current?.fit());
}
