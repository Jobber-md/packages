'use client';

import { useFieldControl } from '@ui-sdk/react/field';
import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import type { CheckedChangeReason } from '#/utils/check-control.js';
import { CheckboxGroupContext } from '#/utils/checkbox-group-context.js';
import type {
  CheckboxGroupContextValue,
  CheckboxGroupSelection,
} from '#/utils/checkbox-group-context.js';
import {
  fieldControlOf,
  useFieldsetDisabled,
  useFormReset,
  useLegendName,
} from '#/utils/form-owner.js';
import { createChange, createStore, useStore } from '#/utils/store.js';
import type { ChangeDetails } from '#/utils/store.js';
import type { Look } from '#/variants/variant-of.js';

/** `restore`: pressed before the page was interactive, or put back by the browser after a reload. */
export type CheckboxGroupChangeReason = 'item-press' | 'reset' | 'restore' | 'imperative';

export type CheckboxGroupChangeDetails = ChangeDetails<CheckboxGroupChangeReason>;

export type CheckboxGroupChangeOptions = {
  reason?: CheckboxGroupChangeReason | undefined;
  event?: Event | undefined;
};

/** Checks values from anywhere: `createCheckboxGroupController()`, given as the group's `controller`. */
export interface CheckboxGroupController<Value extends string = string> {
  getValue: () => Value[];
  /** False when the change was canceled, or the group is disabled. */
  setValue: (value: Value[], options?: CheckboxGroupChangeOptions) => boolean;
  /** Moves focus to the first enabled checkbox. */
  focus: () => void;
}

const targets = new WeakMap<object, CheckboxGroupController>();

export function createCheckboxGroupController<
  Value extends string = string,
>(): CheckboxGroupController<Value> {
  const target = () => targets.get(controller);

  const controller: CheckboxGroupController<Value> = {
    getValue: () => (target()?.getValue() ?? []) as Value[],
    setValue: (value, options) => target()?.setValue(value, options) ?? false,
    focus: () => target()?.focus(),
  };

  return controller;
}

/** What `className`, `style`, `render` and children of a function read. */
export type CheckboxGroupState = {
  value: string[];
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
};

export type CheckboxGroupProps<Value extends string = string> = Loose<
  Omit<PartProps<'div', CheckboxGroupState>, 'defaultValue' | 'onChange' | 'onSelect'>
> &
  Look<'checkbox-group'> & {
    /** The checked checkboxes' values, to control the group. */
    value?: Value[] | undefined;
    /** The values checked at first, and after its form is reset. */
    defaultValue?: Value[] | undefined;
    /** Each change, with why (`details.reason`), the event behind it, and `details.cancel()`. */
    onValueChange?: ((value: Value[], details: CheckboxGroupChangeDetails) => void) | undefined;
    /** Every value a `parent` checkbox checks: with it the parent is right in the server's markup too. */
    allValues?: Value[] | undefined;
    disabled?: boolean | undefined;
    /** Keeps the checkboxes focusable and sent with their form, but not to be changed. */
    readOnly?: boolean | undefined;
    /** Its form isn't sent until one of its checkboxes is checked. */
    required?: boolean | undefined;
    /** The name every checkbox in it is sent by. */
    name?: string | undefined;
    /** The id of its form, when it isn't inside it. */
    form?: string | undefined;
    controller?: CheckboxGroupController<Value> | undefined;
  };

const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((value, index) => value === b[index]);

/** The values in the order of the checkboxes, and those of none after them. */
function inOrder(value: readonly string[], all: readonly string[]) {
  return [
    ...all.filter((item) => value.includes(item)),
    ...value.filter((item) => !all.includes(item)),
  ];
}

type Child = { value: string; disabled: boolean };

/**
 * Checkboxes sharing a name and the list of checked `value`s, with no ui-sdk part. The group, not
 * each checkbox, sits in a Field, or is named by a FieldSet's legend. A `parent` checkbox in it
 * checks them all. Its `data-slot` is `checkbox-group`; its look is the app's CSS.
 */
export function CheckboxGroup<Value extends string = string>({
  value,
  defaultValue,
  onValueChange,
  allValues,
  disabled: ownDisabled = false,
  readOnly = false,
  required = false,
  name,
  form,
  controller,
  render,
  onClick,
  ...props
}: CheckboxGroupProps<Value>) {
  const id = useId();
  const field = useFieldControl();
  const fieldControl = fieldControlOf(field);

  const [store] = useState(() =>
    createStore<CheckboxGroupSelection>({
      value: value ?? defaultValue ?? [],
      children: [],
      locked: [],
      ids: '',
    }),
  );

  const latest = useRef({ value, defaultValue, onValueChange, allValues, off: false });

  const [base] = useState(() => {
    const children = new Map<HTMLInputElement, Child>();
    let group: HTMLElement | null = null;
    let due = false;

    const all = () => latest.current.allValues ?? store.get().children;

    const settle = (next: readonly string[]) => {
      if (!same(next, store.get().value)) {
        store.set({ ...store.get(), value: next });
      }
    };

    const change = (
      given: readonly string[],
      reason: CheckboxGroupChangeReason,
      event: Event | undefined,
    ) => {
      const next = inOrder(given, all());

      if (same(next, inOrder(store.get().value, all()))) {
        return true;
      }

      const details = createChange(reason, event);

      latest.current.onValueChange?.(next as Value[], details);

      if (details.isCanceled) {
        return false;
      }

      if (latest.current.value === undefined) {
        settle(next);
      }

      return true;
    };

    const fromPress = (reason: CheckedChangeReason) => (reason === 'press' ? 'item-press' : reason);

    /** Its checkboxes in the page's order, once for all that came or went in a commit. */
    const refresh = () => {
      due = false;

      const ordered = [...children]
        .filter(([element]) => element.isConnected)
        .toSorted(([a], [b]) =>
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        );
      const state = store.get();
      const next = {
        children: ordered.map(([, child]) => child.value),
        locked: ordered.filter(([, child]) => child.disabled).map(([, child]) => child.value),
        ids: ordered.map(([element]) => element.id).join(' '),
      };

      if (
        next.ids !== state.ids ||
        !same(next.children, state.children) ||
        !same(next.locked, state.locked)
      ) {
        store.set({ ...state, ...next });
      }
    };

    const queueRefresh = () => {
      if (!due) {
        due = true;
        queueMicrotask(refresh);
      }
    };

    const focus = () => {
      const [first] = [...children.keys()]
        .filter((element) => !element.matches(':disabled'))
        .toSorted((a, b) =>
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        );

      first?.focus();
    };

    const target: CheckboxGroupController = {
      getValue: () => [...store.get().value],
      setValue: (next, { reason = 'imperative', event } = {}) =>
        !latest.current.off && change(next, reason, event),
      focus,
    };

    return {
      element: () => group,
      attach: (next: HTMLElement | null) => {
        group = next;
      },
      target,
      focus,
      settle,
      changeOne: ((item, checked, reason, event) => {
        const others = store.get().value.filter((given) => given !== item);

        return change(checked ? [...others, item] : others, fromPress(reason), event);
      }) satisfies CheckboxGroupContextValue['changeOne'],
      changeAll: ((checked, reason, event) => {
        const { value: current, locked } = store.get();
        // A disabled checkbox keeps its state, and doesn't hold the others back.
        const kept = current.filter((item) => locked.includes(item));
        const free = all().filter((item) => !locked.includes(item));
        const full = free.every((item) => current.includes(item));

        return change(checked && !full ? [...kept, ...free] : kept, fromPress(reason), event);
      }) satisfies CheckboxGroupContextValue['changeAll'],
      join: (element: HTMLInputElement, item: string, locked: boolean) => {
        element.id ||= `${id}-${encodeURIComponent(item)}`;
        children.set(element, { value: item, disabled: locked });
        queueRefresh();

        return () => {
          children.delete(element);
          queueRefresh();
        };
      },
      reset: () => {
        const { value: controlled, defaultValue: initial } = latest.current;

        // A controlled one without a default keeps what it shows.
        if (controlled === undefined || initial !== undefined) {
          change(initial ?? [], 'reset', undefined);
        }
      },
    };
  });

  const disabled = ownDisabled || Boolean(field?.disabled);
  const fieldsetDisabled = useFieldsetDisabled(base.element);
  const off = disabled || fieldsetDisabled;

  useLayoutEffect(() => {
    latest.current = { value, defaultValue, onValueChange, allValues, off };

    // A controlled value reaches the checkboxes through the store.
    if (value !== undefined) {
      base.settle(value);
    }
  });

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

  const groupName = name ?? field?.name;
  // By its content, as an app writes the list anew with every render.
  const allKey = allValues?.join('\n');

  const context = useMemo<CheckboxGroupContextValue>(
    () => ({
      store,
      disabled,
      readOnly,
      name: groupName,
      form,
      fieldControl,
      parentChecked: (state) => {
        const every = allKey === undefined ? state.children : allKey.split('\n').filter(Boolean);
        const count = every.filter((item) => state.value.includes(item)).length;

        if (count === 0) {
          return false;
        }

        return count === every.length ? true : 'indeterminate';
      },
      isMissing: (state) => required && state.value.every((item) => state.locked.includes(item)),
      changeOne: base.changeOne,
      changeAll: base.changeAll,
      join: base.join,
    }),
    [store, disabled, readOnly, required, groupName, form, fieldControl, allKey, base],
  );

  useLegendName(base.element, id);

  // The root reads the values only for what is a function of its state.
  const reads = [render, props.className, props.style, props.children].some(
    (given) => typeof given === 'function',
  );
  const current = useStore(store, (state) => (reads ? state.value : null)) ?? store.get().value;
  const state: CheckboxGroupState = { value: [...current], disabled: off, readOnly, required };

  const own = {
    role: 'group',
    'aria-disabled': off ? 'true' : undefined,
    'data-disabled': off ? '' : undefined,
    'data-readonly': readOnly ? '' : undefined,
    'data-required': required ? '' : undefined,
    ...mergeProps({ ref: base.attach }, withLook('checkbox-group', props)),
    // The label of its Field presses the group, which hands the focus on.
    onClick: (event: MouseEvent<HTMLDivElement>) => {
      onClick?.(event);

      if (event.target === event.currentTarget) {
        base.focus();
      }
    },
  };

  return (
    <CheckboxGroupContext value={context}>
      {renderElement(
        'div',
        { ...(field ? field.props(own) : own), 'data-slot': 'checkbox-group' },
        render,
        state,
      )}
    </CheckboxGroupContext>
  );
}
