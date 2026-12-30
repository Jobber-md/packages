/*
 * What Checkbox and Switch do beyond the native `<input type="checkbox">` they render: a third
 * state, a change announced with why it happened that can be canceled, read-only, a controller, a
 * form's reset, and the Field around them. No ui-sdk part: the element takes the press, the keys
 * and the form's part, and React says what it shows.
 */
import { useFieldControl } from '@ui-sdk/react/field';
import { mergeProps } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { useLayoutEffect, useReducer, useRef, useState } from 'react';
import type { ChangeEvent, MouseEvent } from 'react';

import type { Loose } from '#/sdk/loose.js';
import { useFieldsetDisabled, useFormReset } from '#/utils/form-owner.js';
import { createChange } from '#/utils/store.js';
import type { ChangeDetails } from '#/utils/store.js';

/** Checked, unchecked, or `"indeterminate"`: a checkbox that stands for a partly chosen group. */
export type CheckedState = boolean | 'indeterminate';

/** `restore`: it was pressed before the page was interactive, or the browser put it back after a reload. */
export type CheckedChangeReason = 'press' | 'reset' | 'restore' | 'imperative';

export type CheckedChangeDetails = ChangeDetails<CheckedChangeReason>;

export type CheckedChangeOptions = {
  reason?: CheckedChangeReason | undefined;
  event?: Event | undefined;
};

/** Reads and presses a checkbox or a switch from anywhere, given as its `controller`. */
export interface CheckController<Checked extends CheckedState> {
  getChecked: () => Checked;
  /**
   * Sets it as a press would, so `input` and `change` fire. False when the change was canceled,
   * nothing changed, or it is disabled or read-only.
   */
  setChecked: (checked: Checked, options?: CheckedChangeOptions) => boolean;
  /** Checks it, or unchecks a checked one: an indeterminate one becomes checked. */
  toggle: (options?: CheckedChangeOptions) => boolean;
  /** Moves focus to it. */
  focus: () => void;
}

/** What `className`, `style` and `render` of a function read. */
export type CheckState = {
  /** Whether it is checked: false while indeterminate. */
  checked: boolean;
  indeterminate: boolean;
  /** Whether it is disabled, by itself, its field, its group or a fieldset. */
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
};

export type CheckControlOptions<Checked extends CheckedState> = {
  /** Whether it is checked, for a controlled one. */
  checked?: Checked | undefined;
  /** Whether it is checked at first, and after its form is reset. */
  defaultChecked?: Checked | undefined;
  /** Each change, with why (`details.reason`), the event behind it, and `details.cancel()`. */
  onCheckedChange?: ((checked: Checked, details: CheckedChangeDetails) => void) | undefined;
  /** Keeps it focusable and sent with its form, but not to be changed. */
  readOnly?: boolean | undefined;
  /** What it sends while checked: "on" by default. */
  value?: string | undefined;
  /** Reads and presses it from outside. */
  controller?: CheckController<Checked> | undefined;
};

/** A native input's props without what the part decides: an input holds no children. */
export type CheckInputProps<State> = Loose<
  Omit<
    PartProps<'input', State>,
    'type' | 'size' | 'checked' | 'defaultChecked' | 'defaultValue' | 'value' | 'children'
  >
>;

export type CheckControlProps<Checked extends CheckedState> = CheckControlOptions<Checked> &
  CheckInputProps<CheckState>;

const targets = new WeakMap<object, CheckController<CheckedState>>();

export function createCheckController<Checked extends CheckedState>(): CheckController<Checked> {
  const target = () => targets.get(controller);

  const controller: CheckController<Checked> = {
    getChecked: () => (target()?.getChecked() ?? false) as Checked,
    setChecked: (checked, options) => target()?.setChecked(checked, options) ?? false,
    toggle: (options) => target()?.toggle(options) ?? false,
    focus: () => target()?.focus(),
  };

  return controller;
}

/**
 * Checks an element a script changed, and tells the page as the browser does for a press. At once, not
 * when React draws it: who listens reads the element.
 */
export function showChange(element: HTMLInputElement, checked: CheckedState) {
  element.checked = checked === true;
  element.indeterminate = checked === 'indeterminate';
  element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

/** The state's attributes, the same on every control that is checked. */
export function checkAttributes(state: Omit<CheckState, 'indeterminate'>, indeterminate = false) {
  return {
    'data-checked': state.checked ? '' : undefined,
    'data-unchecked': state.checked || indeterminate ? undefined : '',
    'data-indeterminate': indeterminate ? '' : undefined,
    'data-disabled': state.disabled ? '' : undefined,
    'data-readonly': state.readOnly ? '' : undefined,
    'data-required': state.required ? '' : undefined,
  };
}

/** The group that holds a checkbox's state in its place. */
export type CheckOwner = {
  checked: CheckedState;
  /** False when the group refused the change. */
  change: (checked: boolean, reason: CheckedChangeReason, event: Event | undefined) => boolean;
  disabled: boolean;
  readOnly: boolean;
  /** Whether the group still waits for one of its checkboxes: the browser asks for this one. */
  required: boolean;
  name: string | undefined;
  form: string | undefined;
  /** Whether the Field around it is the group's, and so wires the group alone. */
  ownsField: boolean;
  /** Makes the element one of the group's, until what it returns is run. */
  join: ((element: HTMLInputElement) => () => void) | undefined;
};

/** A checkbox's or a switch's props, for `renderElement`, the state its functions read, and its element. */
export function useCheckControl<Checked extends CheckedState>(
  {
    checked,
    defaultChecked,
    onCheckedChange,
    controller,
    disabled: ownDisabled,
    readOnly: ownReadOnly,
    required = false,
    name,
    form,
    onChange,
    onClick,
    ...props
  }: Omit<CheckControlProps<Checked>, 'render'>,
  owner?: CheckOwner,
): {
  props: Record<string, unknown>;
  state: CheckState;
  /** The element, once it is in the page. */
  element: () => HTMLInputElement | null;
} {
  const nearest = useFieldControl();
  const field = owner?.ownsField ? null : nearest;
  const [own, setOwn] = useState<CheckedState>(defaultChecked ?? false);
  // The browser has already turned a refused press, and only a render turns it back.
  const [, draw] = useReducer((count: number) => count + 1, 0);
  const shown = owner?.checked ?? checked ?? own;
  const readOnly = Boolean(ownReadOnly || owner?.readOnly);
  const givenDisabled = Boolean(ownDisabled || field?.disabled || owner?.disabled);
  const now = { shown, checked, defaultChecked, onCheckedChange, readOnly, owner };
  const latest = useRef(now);

  const [base] = useState(() => {
    let element: HTMLInputElement | null = null;
    // The state last accepted: the owner's again once it renders.
    let current = shown;

    const change = (next: CheckedState, reason: CheckedChangeReason, event?: Event) => {
      const { owner: group, onCheckedChange: announce, checked: controlled } = latest.current;
      const details = createChange(reason, event);

      if (group && !group.change(next === true, reason, event)) {
        return false;
      }

      announce?.(next as Checked, details);

      if (group) {
        return true;
      }

      if (details.isCanceled) {
        return false;
      }

      current = next;

      if (controlled === undefined) {
        setOwn(next);
      }

      return true;
    };

    const setChecked = (
      next: CheckedState,
      { reason = 'imperative', event }: CheckedChangeOptions = {},
    ) => {
      if (
        !element ||
        element.matches(':disabled') ||
        latest.current.readOnly ||
        next === current ||
        !change(next, reason, event)
      ) {
        return false;
      }

      showChange(element, next);
      // An owner that kept its own value has it back.
      draw();

      return true;
    };

    const target: CheckController<CheckedState> = {
      getChecked: () => current,
      setChecked,
      toggle: (options) => setChecked(current !== true, options),
      focus: () => element?.focus(),
    };

    return {
      element: () => element,
      attach: (next: HTMLInputElement | null) => {
        element = next;
      },
      adopt: (next: CheckedState) => {
        current = next;
      },
      target,
      press: (input: HTMLInputElement, event: Event) => {
        if (!latest.current.readOnly && !event.defaultPrevented) {
          change(input.checked, 'press', event);
        }

        draw();
      },
      reset: () => {
        const { owner: group, checked: controlled, defaultChecked: initial } = latest.current;

        // A group resets its own; a controlled one without a default keeps what it shows.
        if (!group && (controlled === undefined || initial !== undefined)) {
          const next = initial ?? false;

          if (next !== current) {
            change(next, 'reset');
          }
        }

        draw();
      },
      /* Pressed before the page was interactive, or put back by the browser after a reload. */
      start: (input: HTMLInputElement) => {
        if (input.checked !== input.defaultChecked && input.checked !== (current === true)) {
          change(input.checked, 'restore');
          draw();
        }
      },
    };
  });

  useLayoutEffect(() => {
    const element = base.element();

    if (element) {
      base.start(element);
    }
  }, [base]);

  useLayoutEffect(() => {
    latest.current = now;
    base.adopt(shown);

    const element = base.element();

    // The browser drops the dash on a press, and no attribute says it.
    if (element) {
      element.checked = shown === true;
      element.indeterminate = shown === 'indeterminate';
    }
  });

  const join = owner?.join;

  useLayoutEffect(() => {
    const element = base.element();

    return element ? join?.(element) : undefined;
  }, [base, join]);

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

  const ownerForm = form ?? owner?.form;

  useFormReset(base.element, ownerForm, base.reset);

  const fieldsetDisabled = useFieldsetDisabled(base.element);
  const indeterminate = shown === 'indeterminate';

  const state: CheckState = {
    checked: shown === true,
    indeterminate,
    disabled: givenDisabled || fieldsetDisabled,
    readOnly,
    required,
  };

  const given = {
    type: 'checkbox',
    ...checkAttributes(state, indeterminate),
    'aria-readonly': readOnly ? 'true' : undefined,
    ...mergeProps({ ref: base.attach }, props),
    name: name ?? (owner ? owner.name : field?.name),
    form: ownerForm,
    disabled: givenDisabled,
    required: required || owner?.required,
    checked: shown === true,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      base.press(event.currentTarget, event.nativeEvent);
      onChange?.(event);
    },
    onClick: (event: MouseEvent<HTMLInputElement>) => {
      onClick?.(event);

      if (readOnly) {
        event.preventDefault();
      }
    },
  };

  return { props: field ? field.props(given) : given, state, element: base.element };
}
