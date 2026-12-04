'use client';

import * as Sdk from '@ui-sdk/react/radio';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { radioGroupStyles } from './radio-group.styles.js';

// Its controller, ui-sdk's: sets the value from outside.
export { createRadioGroupController } from '@ui-sdk/react/radio';
export type { RadioGroupController } from '@ui-sdk/react/radio';

type SdkRadioGroupProps = ComponentProps<typeof Sdk.RadioGroup>;

/**
 * On ui-sdk: radios sharing one value, one tab stop and the arrow keys between them. The
 * value is a string, `null` when none is checked, and `onValueChange` gets the same. The
 * group sits in a Field (the label names it) or a FieldSet (the legend does). Its
 * `data-slot` is `radio-group`.
 */
export function RadioGroup({ className, ...props }: Loose<SdkRadioGroupProps>) {
  return (
    <Sdk.RadioGroup {...defined(props)} className={mergeClass(radioGroupStyles(), className)} />
  );
}
