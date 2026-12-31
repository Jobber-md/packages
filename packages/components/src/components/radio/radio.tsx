'use client';

import { useFieldControl } from '@ui-sdk/react/field';
import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import { use, useLayoutEffect, useState } from 'react';
import type { ChangeEvent, MouseEvent } from 'react';

import { withLook } from '#/sdk/look.js';
import { checkAttributes } from '#/utils/check-control.js';
import type { CheckInputProps, CheckState } from '#/utils/check-control.js';
import { fieldControlOf, useFieldsetDisabled } from '#/utils/form-owner.js';
import { RadioGroupContext } from '#/utils/radio-group-context.js';
import { useStore } from '#/utils/store.js';
import type { Look } from '#/variants/variant-of.js';

/** What `className`, `style` and `render` of a function read. */
export type RadioState = Omit<CheckState, 'indeterminate'>;

export type RadioProps = Omit<CheckInputProps<RadioState>, 'name' | 'form' | 'required'> &
  Look<'radio'> & {
    /** What the group's value is while this one is checked. */
    value: string;
  };

/**
 * One choice of a RadioGroup: a native `<input type="radio">`, with no ui-sdk part behind it, checked
 * while the group's value is its `value`.
 *
 * Its `data-slot` is `radio`. Its look is the app's CSS, by `data-variant` and the state
 * (`data-checked`, `data-unchecked`, `data-disabled`, `data-readonly`, `data-required`): with
 * `appearance: none` the ring is the element's and the dot its `::before`, since an input holds no
 * children. An icon or a swatch goes beside it, in a `<label>` around the two.
 */
export function Radio({ value, disabled, onChange, onClick, render, ...props }: RadioProps) {
  const group = use(RadioGroupContext);

  if (!group) {
    throw new Error('Radio goes inside a RadioGroup.');
  }

  const nearest = useFieldControl();
  // The Field around the group wires the group, one of the radio's own (a ChoiceCard) the radio.
  const field = fieldControlOf(nearest) === group.fieldControl ? null : nearest;
  const checked = useStore(group.store, (selected) => selected === value);

  const [base] = useState(() => {
    let element: HTMLInputElement | null = null;
    let started = false;

    return {
      element: () => element,
      attach: (next: HTMLInputElement | null) => {
        element = next;
      },
      /* Pressed before the page was interactive, or put back by the browser after a reload. */
      start: (own: string, restore: (value: string) => void) => {
        if (!started && element?.checked && !element.defaultChecked) {
          restore(own);
        }

        started = true;
      },
    };
  });

  const { restore } = group;

  useLayoutEffect(() => base.start(value, restore), [base, value, restore]);

  const fieldsetDisabled = useFieldsetDisabled(base.element);
  const givenDisabled = Boolean(disabled || field?.disabled || group.disabled);

  const state: RadioState = {
    checked,
    disabled: givenDisabled || fieldsetDisabled,
    readOnly: group.readOnly,
    required: group.required,
  };

  const own = {
    type: 'radio',
    ...checkAttributes(state),
    ...mergeProps({ ref: base.attach }, withLook('radio', props)),
    value,
    name: group.name,
    form: group.form,
    disabled: givenDisabled,
    required: group.required,
    checked,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      group.press(value, event.nativeEvent);
      onChange?.(event);
    },
    onClick: (event: MouseEvent<HTMLInputElement>) => {
      onClick?.(event);

      // Safari leaves the focus where it was, and the arrow keys with it.
      event.currentTarget.focus({ preventScroll: true });

      if (group.readOnly) {
        event.preventDefault();
      }
    },
  };

  return renderElement(
    'input',
    { ...(field ? field.props(own) : own), 'data-slot': 'radio' },
    render,
    state,
  );
}
