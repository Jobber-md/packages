/*
 * What Input and Textarea do beyond the native element they render: a value announced with why it
 * changed, a change that can be canceled, a controller, a form's reset, and the Field around them.
 * No ui-sdk part: the element holds the text, and React only what the attributes say of it.
 */
import { useFieldControl } from '@ui-sdk/react/field';
import { mergeProps } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { useLayoutEffect, useRef, useState } from 'react';
import type { ChangeEvent, CompositionEvent } from 'react';

import type { Loose } from '#/sdk/loose.js';
import { createChange } from '#/utils/store.js';
import type { ChangeDetails } from '#/utils/store.js';

type TextTag = 'input' | 'textarea';

export type TextElement = HTMLInputElement | HTMLTextAreaElement;

export type InputValueChangeReason = 'input-change' | 'clear-press' | 'reset' | 'imperative';

export type InputValueChangeDetails = ChangeDetails<InputValueChangeReason>;

export type InputChangeOptions = {
  reason?: InputValueChangeReason | undefined;
  event?: Event | undefined;
};

/** What `className`, `style` and `render` of a function read. */
export type InputState = {
  /** Whether the field holds any text. */
  filled: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
};

/** Reads and writes a text field from anywhere: `createInputController()`, given as its `controller`. */
export interface InputController {
  /** The current value. */
  getValue: () => string;
  /**
   * Sets the value as if the user typed it, so `input` fires. False when the change was canceled
   * or nothing changed.
   */
  setValue: (value: string, options?: InputChangeOptions) => boolean;
  /** Empties the field, as `setValue('')` does. */
  clear: (options?: InputChangeOptions) => boolean;
  /** Moves focus to the field. */
  focus: () => void;
}

export type TextControlOptions = {
  /** The value, for a controlled field. */
  value?: string | undefined;
  /** The value it starts with, and goes back to when its form is reset. */
  defaultValue?: string | undefined;
  /** Each change, with why (`details.reason`), the event behind it, and `details.cancel()`. */
  onValueChange?: ((value: string, details: InputValueChangeDetails) => void) | undefined;
  /** Reads and writes the field from outside: `createInputController()`. */
  controller?: InputController | undefined;
};

export type TextControlProps<Tag extends TextTag> = TextControlOptions &
  Loose<Omit<PartProps<Tag, InputState>, 'value' | 'defaultValue'>>;

const targets = new WeakMap<InputController, InputController>();

export function createInputController(): InputController {
  const controller: InputController = {
    getValue: () => targets.get(controller)?.getValue() ?? '',
    setValue: (value, options) => targets.get(controller)?.setValue(value, options) ?? false,
    clear: (options) => targets.get(controller)?.clear(options) ?? false,
    focus: () => targets.get(controller)?.focus(),
  };

  return controller;
}

/** Writes the text as typing does, so React and every other listener hear an `input`. */
function writeAsTyped(element: TextElement, value: string) {
  // React keeps the last value it saw behind a setter of its own on the element, and would miss
  // an `input` whose value it had been told of: the class's own setter goes past it.
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')?.set?.call(
    element,
    value,
  );
  element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

/** Puts the text back after a canceled change, with the caret where it was before it. */
function putBack(element: TextElement, value: string) {
  const { selectionStart } = element;
  const added = element.value.length - value.length;

  element.value = value;

  // An email or a number has no selection to read or set.
  if (selectionStart !== null) {
    const caret = Math.max(0, selectionStart - added);

    element.setSelectionRange(caret, caret);
  }
}

/** A text field's props, for `renderElement`, the state its functions read, and its element. */
export function useTextControl<Tag extends TextTag>({
  value,
  defaultValue,
  onValueChange,
  controller,
  onChange,
  onCompositionEnd,
  ...props
}: Omit<TextControlProps<Tag>, 'render'>): {
  props: Record<string, unknown>;
  state: InputState;
  /** The element, once it is in the page. */
  element: () => TextElement | null;
} {
  const field = useFieldControl();
  const [ownFilled, setOwnFilled] = useState(Boolean(defaultValue));
  const latest = useRef({ value, defaultValue, onValueChange });

  const [base] = useState(() => {
    let element: TextElement | null = null;
    // The text last accepted. The owner's, once it renders: a change it didn't take is dropped.
    let text = value ?? defaultValue ?? '';
    // While a controller writes, its own `input` is no typing.
    let writing = false;

    const current = () => latest.current.value ?? text;

    const accept = (next: string) => {
      text = next;

      if (latest.current.value === undefined) {
        setOwnFilled(next !== '');
      }
    };

    const announce = (next: string, reason: InputValueChangeReason, event: Event | undefined) => {
      const details = createChange(reason, event);

      latest.current.onValueChange?.(next, details);

      return !details.isCanceled;
    };

    const typed = (input: TextElement, event: Event) => {
      const next = input.value;

      if (writing || next === current()) {
        return;
      }

      if (announce(next, 'input-change', event)) {
        accept(next);

        return;
      }

      // Text rewritten under an input method would break it off: the end of it asks again.
      if (!(event instanceof InputEvent && event.isComposing)) {
        putBack(input, current());
      }
    };

    const setValue = (next: string, { reason = 'imperative', event }: InputChangeOptions = {}) => {
      // A script can empty a file input, not fill it.
      if (!element || (element.type === 'file' && next !== '')) {
        return false;
      }

      if ((next === current() && next === text) || !announce(next, reason, event)) {
        return false;
      }

      accept(next);

      if (element.value !== next) {
        writing = true;

        try {
          writeAsTyped(element, next);
        } finally {
          writing = false;
        }
      }

      return true;
    };

    const target: InputController = {
      // The element's own, which a script may have written past the field.
      getValue: () => latest.current.value ?? element?.value ?? text,
      setValue,
      clear: (options) => setValue('', options),
      focus: () => element?.focus(),
    };

    /* The browser has put its own default back; the field's `defaultValue` wins, unless canceled. */
    const reset = (input: TextElement) => {
      const next = latest.current.defaultValue ?? input.value;
      const kept = next === current() || !announce(next, 'reset', undefined);
      const shown = kept ? current() : next;

      if (!kept) {
        accept(next);
      }

      // A controlled one shows the default once its owner renders it.
      if ((kept || latest.current.value === undefined) && input.value !== shown) {
        input.value = shown;
      }
    };

    return {
      element: () => element,
      attach: (next: TextElement | null) => {
        element = next;
      },
      target,
      typed,
      reset,
      adopt: (next: string) => {
        text = next;
      },
      /* Text typed, or restored by the browser, before the page was interactive. */
      start: (input: TextElement) => {
        if (input.value === text || input.value === input.defaultValue) {
          return;
        }

        if (latest.current.value === undefined) {
          accept(input.value);
        } else {
          typed(input, new Event('input'));
        }
      },
    };
  });

  useLayoutEffect(() => {
    latest.current = { value, defaultValue, onValueChange };

    if (value !== undefined) {
      base.adopt(value);
    }
  });

  useLayoutEffect(() => {
    const element = base.element();

    if (!element) {
      return undefined;
    }

    base.start(element);

    const { ownerDocument } = element;

    const onReset = (event: Event) => {
      if (event.target !== element.form) {
        return;
      }

      // The event comes before the reset, and may still be prevented.
      setTimeout(() => {
        if (!event.defaultPrevented && base.element() === element) {
          base.reset(element);
        }
      });
    };

    ownerDocument.addEventListener('reset', onReset, true);

    return () => ownerDocument.removeEventListener('reset', onReset, true);
  }, [base]);

  useLayoutEffect(() => {
    if (!controller) {
      return undefined;
    }

    targets.set(controller, base.target);

    return () => {
      if (targets.get(controller) === base.target) {
        targets.delete(controller);
      }
    };
  }, [controller, base]);

  const state: InputState = {
    filled: value === undefined ? ownFilled : value !== '',
    disabled: Boolean(props.disabled || field?.disabled),
    readOnly: Boolean(props.readOnly),
    required: Boolean(props.required),
  };

  const own = {
    'data-filled': state.filled ? '' : undefined,
    'data-disabled': state.disabled ? '' : undefined,
    'data-readonly': state.readOnly ? '' : undefined,
    'data-required': state.required ? '' : undefined,
    ...mergeProps({ ref: base.attach }, props),
    name: props.name ?? field?.name,
    value,
    defaultValue: value === undefined ? defaultValue : undefined,
    onChange: (event: ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => {
      base.typed(event.currentTarget, event.nativeEvent);
      onChange?.(event);
    },
    onCompositionEnd: (event: CompositionEvent<HTMLInputElement & HTMLTextAreaElement>) => {
      base.typed(event.currentTarget, event.nativeEvent);
      onCompositionEnd?.(event);
    },
  };

  return { props: field ? field.props(own) : own, state, element: base.element };
}
