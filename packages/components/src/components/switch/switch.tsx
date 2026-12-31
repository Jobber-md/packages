'use client';

import { renderElement } from '@ui-sdk/react/primitive';

import { withLook } from '#/sdk/look.js';
import { createCheckController, useCheckControl } from '#/utils/check-control.js';
import type { CheckController, CheckControlProps } from '#/utils/check-control.js';
import type { Look } from '#/variants/variant-of.js';

export type {
  CheckedChangeDetails,
  CheckedChangeReason,
  CheckState as SwitchState,
} from '#/utils/check-control.js';

/** Reads and turns a switch from anywhere: `createSwitchController()`, given as its `controller`. */
export type SwitchController = CheckController<boolean>;

export function createSwitchController(): SwitchController {
  return createCheckController<boolean>();
}

export type SwitchProps = CheckControlProps<boolean> & Look<'switch'>;

/**
 * A setting turned on or off: a native `<input type="checkbox" role="switch">`, with no ui-sdk part
 * behind it. `checked` and `onCheckedChange(checked, details)` control it, `details.cancel()` keeps
 * it as it was, and in a Field the label names it.
 *
 * Its `data-slot` is `switch`. Its look is the app's CSS, by the state (`data-checked`,
 * `data-unchecked`, `data-disabled`, `data-readonly`, `data-required`): with `appearance: none` the
 * track is the element's and the thumb its `::before`, since an input holds no children. Without
 * either it is the browser's checkbox.
 */
export function Switch({ render, ...props }: SwitchProps) {
  const { props: own, state } = useCheckControl<boolean>(withLook('switch', props));

  return renderElement('input', { role: 'switch', ...own, 'data-slot': 'switch' }, render, state);
}
