'use client';

import { useFieldControl } from '@ui-sdk/react/field';
import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { useId, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import { showChange } from '#/utils/check-control.js';
import {
  fieldControlOf,
  useFieldsetDisabled,
  useFormReset,
  useLegendName,
} from '#/utils/form-owner.js';
import { RadioGroupContext } from '#/utils/radio-group-context.js';
import type {
  RadioGroupChangeReason,
  RadioGroupContextValue,
} from '#/utils/radio-group-context.js';
import { createChange, createStore, useStore } from '#/utils/store.js';
import type { ChangeDetails } from '#/utils/store.js';
import type { Look } from '#/variants/variant-of.js';

export type { RadioGroupChangeReason } from '#/utils/radio-group-context.js';

export type RadioGroupChangeDetails = ChangeDetails<RadioGroupChangeReason>;

export type RadioGroupChangeOptions = {
  reason?: RadioGroupChangeReason | undefined;
  event?: Event | undefined;
};

/** Checks a radio from anywhere: `createRadioGroupController()`, given as the group's `controller`. */
export interface RadioGroupController<Value extends string = string> {
  getValue: () => Value | null;
  /**
   * Checks the radio of the value, or none with `null`. False when the change was canceled, nothing
   * changed, or the group is read-only or the radio disabled.
   */
  setValue: (value: Value | null, options?: RadioGroupChangeOptions) => boolean;
  /** Moves focus to the checked radio, or the first one. */
  focus: () => void;
}

const targets = new WeakMap<object, RadioGroupController>();

export function createRadioGroupController<
  Value extends string = string,
>(): RadioGroupController<Value> {
  const target = () => targets.get(controller);

  const controller: RadioGroupController<Value> = {
    getValue: () => (target()?.getValue() ?? null) as Value | null,
    setValue: (value, options) => target()?.setValue(value, options) ?? false,
    focus: () => target()?.focus(),
  };

  return controller;
}

/** What `className`, `style`, `render` and children of a function read. */
export type RadioGroupState = {
  value: string | null;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
};

export type RadioGroupProps<Value extends string = string> = Loose<
  Omit<PartProps<'div', RadioGroupState>, 'defaultValue' | 'onChange' | 'onSelect'>
> &
  Look<'radio-group'> & {
    /** The checked radio's value, to control the group: `null` when none is. */
    value?: Value | null | undefined;
    /** The value checked at first, and after its form is reset. */
    defaultValue?: Value | null | undefined;
    /** Each change, with why (`details.reason`), the event behind it, and `details.cancel()`. */
    onValueChange?: ((value: Value | null, details: RadioGroupChangeDetails) => void) | undefined;
    disabled?: boolean | undefined;
    /** Keeps the radios focusable and sent with their form, but not to be changed. */
    readOnly?: boolean | undefined;
    /** Its form isn't sent until one of its radios is checked. */
    required?: boolean | undefined;
    /** The name it is sent by; without one it isn't. */
    name?: string | undefined;
    /** The id of its form, when it isn't inside it. */
    form?: string | undefined;
    /** Whether the arrow keys wrap from the last radio to the first: true by default. */
    loop?: boolean | undefined;
    controller?: RadioGroupController<Value> | undefined;
  };

/** The group's radios, in the page's order. */
function radiosIn(group: HTMLElement) {
  return [...group.querySelectorAll<HTMLInputElement>('input[type="radio"]')].filter(
    (radio) => radio.closest('[role="radiogroup"]') === group,
  );
}

/** Where a key goes: on, back, or nowhere for one that isn't an arrow alone. */
function stepOf(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) {
    return 0;
  }

  switch (event.key) {
    case 'ArrowDown':
      return 1;
    case 'ArrowUp':
      return -1;
    case 'ArrowRight':
    case 'ArrowLeft': {
      const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';

      return (event.key === 'ArrowRight') === rtl ? -1 : 1;
    }
    default:
      return 0;
  }
}

/**
 * Radios sharing one value, with no ui-sdk part: they are native radios of one name, so they are one
 * tab stop by the browser. The arrow keys are the kit's: Safari's own stop at the ends and go the wrong
 * way in right-to-left text. The value is a string, `null` when none is
 * checked, and `onValueChange` gets the same. The group sits in a Field (the label names it) or a
 * FieldSet (the legend does). Its `data-slot` is `radio-group`; its look is the app's CSS.
 */
export function RadioGroup<Value extends string = string>({
  value,
  defaultValue,
  onValueChange,
  disabled: ownDisabled = false,
  readOnly = false,
  required = false,
  name,
  form,
  loop = true,
  controller,
  render,
  onClick,
  onKeyDown,
  ...props
}: RadioGroupProps<Value>) {
  const id = useId();
  const field = useFieldControl();
  const fieldControl = fieldControlOf(field);
  const [store] = useState(() => createStore<string | null>(value ?? defaultValue ?? null));
  const latest = useRef({ value, defaultValue, onValueChange, readOnly, off: false });
  // The browser has already moved the check of a refused press, and `sync` moves it back.
  const [drawn, draw] = useReducer((count: number) => count + 1, 0);

  const [base] = useState(() => {
    let group: HTMLElement | null = null;
    // Whether the press under way is an arrow key's.
    let byKey = false;

    const change = (
      next: string | null,
      reason: RadioGroupChangeReason,
      event: Event | undefined,
    ) => {
      if (next === store.get()) {
        return false;
      }

      const details = createChange(reason, event);

      latest.current.onValueChange?.(next as Value | null, details);

      if (details.isCanceled) {
        return false;
      }

      if (latest.current.value === undefined) {
        store.set(next);
      }

      return true;
    };

    const radios = () =>
      group ? radiosIn(group).filter((radio) => !radio.matches(':disabled')) : [];

    const focus = () => {
      const all = radios();

      (all.find((radio) => radio.checked) ?? all[0])?.focus();
    };

    const target: RadioGroupController = {
      getValue: () => store.get(),
      setValue: (next, { reason = 'imperative', event } = {}) => {
        const { off, readOnly: fixed } = latest.current;
        const all = group ? radiosIn(group) : [];
        // The one to check, or with `null` the one to uncheck.
        const radio = all.find((item) => (next === null ? item.checked : item.value === next));

        if (off || fixed || radio?.matches(':disabled') || !change(next, reason, event)) {
          return false;
        }

        if (radio) {
          showChange(radio, next !== null);
        }

        // An owner that kept its own value has it back.
        draw();

        return true;
      },
      focus,
    };

    return {
      element: () => group,
      attach: (next: HTMLElement | null) => {
        group = next;
      },
      target,
      focus,
      sync: () => {
        for (const radio of group ? radiosIn(group) : []) {
          radio.checked = radio.value === store.get();
        }
      },
      /** Moves the focus, and the check with it, `step` radios on. False when the key isn't the group's. */
      move: (from: EventTarget, step: number, wraps: boolean) => {
        const all = radios();
        const at = all.indexOf(from as HTMLInputElement);
        const to = at + step;

        if (at === -1) {
          return false;
        }

        const next = wraps ? all[(to + all.length) % all.length] : all[to];

        next?.focus();

        if (next && !next.checked && !latest.current.readOnly) {
          byKey = true;
          next.click();
          byKey = false;
        }

        return true;
      },
      press: (next: string, event: Event) => {
        if (!latest.current.readOnly && !event.defaultPrevented) {
          change(next, byKey ? 'list-navigation' : 'item-press', event);
        }

        draw();
      },
      restore: (next: string) => {
        change(next, 'restore', undefined);
        draw();
      },
      reset: () => {
        const { value: controlled, defaultValue: initial } = latest.current;

        // A controlled one without a default keeps what it shows.
        if (controlled === undefined || initial !== undefined) {
          change(initial ?? null, 'reset', undefined);
        }

        draw();
      },
    };
  });

  const disabled = ownDisabled || Boolean(field?.disabled);
  const fieldsetDisabled = useFieldsetDisabled(base.element);
  const off = disabled || fieldsetDisabled;

  useLayoutEffect(() => {
    latest.current = { value, defaultValue, onValueChange, readOnly, off };

    // A controlled value reaches the radios through the store.
    if (value !== undefined) {
      store.set(value);
    }
  });

  useLayoutEffect(() => {
    if (drawn > 0) {
      base.sync();
    }
  }, [base, drawn]);

  useFormReset(base.element, form, base.reset);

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

  const givenName = name ?? field?.name;
  const unnamed = givenName === undefined;

  // The browser needs a name to make one group of the radios: one the app didn't give isn't sent.
  useLayoutEffect(() => {
    const page = base.element()?.ownerDocument;

    if (!unnamed || !page) {
      return undefined;
    }

    const leaveOut = (event: FormDataEvent) => event.formData.delete(id);

    page.addEventListener('formdata', leaveOut, true);

    return () => page.removeEventListener('formdata', leaveOut, true);
  }, [base, unnamed, id]);

  const context = useMemo<RadioGroupContextValue>(
    () => ({
      store,
      disabled,
      readOnly,
      required,
      name: givenName ?? id,
      form,
      fieldControl,
      press: base.press,
      restore: base.restore,
    }),
    [store, disabled, readOnly, required, givenName, id, form, fieldControl, base],
  );

  useLegendName(base.element, id);

  // The root reads the value only for what is a function of its state.
  const reads = [render, props.className, props.style, props.children].some(
    (given) => typeof given === 'function',
  );
  const current = useStore(store, (selected) => (reads ? selected : null));
  const state: RadioGroupState = { value: current, disabled: off, readOnly, required };

  const own = {
    role: 'radiogroup',
    'aria-required': required ? 'true' : undefined,
    'aria-readonly': readOnly ? 'true' : undefined,
    'aria-disabled': off ? 'true' : undefined,
    'data-disabled': off ? '' : undefined,
    'data-readonly': readOnly ? '' : undefined,
    'data-required': required ? '' : undefined,
    ...mergeProps({ ref: base.attach }, withLook('radio-group', props)),
    // The label of its Field presses the group, which hands the focus on.
    onClick: (event: MouseEvent<HTMLDivElement>) => {
      onClick?.(event);

      if (event.target === event.currentTarget) {
        base.focus();
      }
    },
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);

      const step = stepOf(event);

      if (step !== 0 && !event.defaultPrevented && base.move(event.target, step, loop)) {
        event.preventDefault();
      }
    },
  };

  return (
    <RadioGroupContext value={context}>
      {renderElement(
        'div',
        { ...(field ? field.props(own) : own), 'data-slot': 'radio-group' },
        render,
        state,
      )}
    </RadioGroupContext>
  );
}
