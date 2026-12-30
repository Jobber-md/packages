'use client';

import * as Headless from '@ui-sdk/react/radio';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

// Its controller, ui-sdk's: sets the value from outside.
export { createRadioGroupController } from '@ui-sdk/react/radio';
export type { RadioGroupController } from '@ui-sdk/react/radio';

type HeadlessRadioGroupProps = ComponentProps<typeof Headless.RadioGroup>;

/**
 * On ui-sdk: radios sharing one value, one tab stop and the arrow keys between them. The
 * value is a string, `null` when none is checked, and `onValueChange` gets the same. The
 * group sits in a Field (the label names it) or a FieldSet (the legend does). Its
 * `data-slot` is `radio-group`; its look is the app's CSS.
 */
export function RadioGroup(props: Loose<HeadlessRadioGroupProps> & Look<'radio-group'>) {
  return <Headless.RadioGroup {...defined(withLook(props))} />;
}
