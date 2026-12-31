'use client';

import { useFieldControl } from '@ui-sdk/react/field';
import { renderElement } from '@ui-sdk/react/primitive';
import { use, useCallback } from 'react';

import { withLook } from '#/sdk/look.js';
import { createCheckController, useCheckControl } from '#/utils/check-control.js';
import type {
  CheckController,
  CheckControlProps,
  CheckedState,
  CheckOwner,
} from '#/utils/check-control.js';
import { CheckboxGroupContext } from '#/utils/checkbox-group-context.js';
import type { CheckboxGroupContextValue } from '#/utils/checkbox-group-context.js';
import { fieldControlOf } from '#/utils/form-owner.js';
import { useStore } from '#/utils/store.js';
import type { Look } from '#/variants/variant-of.js';

export type {
  CheckedChangeDetails,
  CheckedChangeReason,
  CheckedState,
  CheckState as CheckboxState,
} from '#/utils/check-control.js';

/** Reads and presses a checkbox from anywhere: `createCheckboxController()`, given as its `controller`. */
export type CheckboxController = CheckController<CheckedState>;

export function createCheckboxController(): CheckboxController {
  return createCheckController<CheckedState>();
}

export type CheckboxProps = CheckControlProps<CheckedState> &
  Look<'checkbox'> & {
    /** Stands for the whole CheckboxGroup it's in: checks every value of it, or unchecks them. */
    parent?: boolean | undefined;
  };

/**
 * A native `<input type="checkbox">`, with no ui-sdk part behind it. `checked` is `true`, `false` or
 * `"indeterminate"` (a partly chosen group), and `onCheckedChange(checked, details)` gets the same; a
 * press always makes it `true` or `false`, and `details.cancel()` keeps it as it was. In a Field the
 * label names it, in a CheckboxGroup the group holds its state, by its `value`.
 *
 * Its `data-slot` is `checkbox`. Its look is the app's CSS, by the state (`data-checked`,
 * `data-unchecked`, `data-indeterminate`, `data-disabled`, `data-readonly`, `data-required`): with
 * `appearance: none` the box is the element's and the tick its `::before`, since an input holds no
 * children. Without either it is the browser's own.
 */
export function Checkbox({ parent = false, ...props }: CheckboxProps) {
  const group = use(CheckboxGroupContext);

  return group ? (
    <GroupedCheckbox {...props} parent={parent} group={group} />
  ) : (
    <CheckboxInput {...props} />
  );
}

function CheckboxInput({ render, owner, ...props }: CheckboxInputProps) {
  const { props: own, state } = useCheckControl<CheckedState>(withLook('checkbox', props), owner);

  return renderElement('input', { ...own, 'data-slot': 'checkbox' }, render, state);
}

type CheckboxInputProps = Omit<CheckboxProps, 'parent'> & { owner?: CheckOwner | undefined };

function GroupedCheckbox({
  group,
  parent,
  ...props
}: Omit<CheckboxProps, 'parent'> & { parent: boolean; group: CheckboxGroupContextValue }) {
  const { value = 'on' } = props;
  const field = useFieldControl();
  const { store, join: joinGroup } = group;
  const disabled = Boolean(props.disabled || field?.disabled);

  const checked = useStore(store, (state) =>
    parent ? group.parentChecked(state) : state.value.includes(value),
  );
  const missing = useStore(store, (state) => !parent && group.isMissing(state));
  const controls = useStore(store, (state) => (parent ? state.ids : ''));

  // Its value and its place in the group: for the parent, the order of the values and the focus.
  const join = useCallback(
    (element: HTMLInputElement) => joinGroup(element, value, disabled),
    [joinGroup, value, disabled],
  );

  const owner: CheckOwner = {
    checked,
    change: (next, reason, event) =>
      // A parent isn't put back by itself: it follows the checkboxes that are.
      parent
        ? reason !== 'restore' && group.changeAll(next, reason, event)
        : group.changeOne(value, next, reason, event),
    disabled: group.disabled,
    readOnly: group.readOnly,
    required: missing,
    // A parent stands for the others, so it sends nothing.
    name: parent ? undefined : group.name,
    form: group.form,
    ownsField: fieldControlOf(field) === group.fieldControl,
    join: parent ? undefined : join,
  };

  return (
    <CheckboxInput
      aria-controls={controls || undefined}
      {...props}
      value={value}
      name={parent ? undefined : props.name}
      owner={owner}
    />
  );
}
