'use client';

import { withLook } from '#/sdk/look.js';
import type { TextControlProps } from '#/utils/text-control.js';
import type { Look } from '#/variants/variant-of.js';

import { InputPart } from './input-part.js';

// Its controller: sets the value or focuses it from outside.
export { createInputController } from '#/utils/text-control.js';
export type {
  InputController,
  InputState,
  InputValueChangeDetails,
  InputValueChangeReason,
} from '#/utils/text-control.js';

export type InputProps = Omit<TextControlProps<'input'>, 'size'> & Look<'input'>;

/**
 * A native `<input>`, wired to the Field it's in (its label, description, error and `aria-invalid`;
 * `data-invalid` for the styles), with no ui-sdk part behind it. `value` and `onValueChange(value,
 * details)` control it; a native `onChange` still works. `details` says why it changed (`reason`)
 * and `details.cancel()` keeps the text as it was. Its `data-slot` is `input`; its look is the
 * app's CSS, by `data-size` and the state: `data-filled`, `data-disabled`, `data-readonly`,
 * `data-required`.
 */
export function Input(props: InputProps) {
  return <InputPart {...withLook('input', props)} slot="input" />;
}
