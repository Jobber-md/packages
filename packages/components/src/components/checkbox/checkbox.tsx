'use client';

import * as Sdk from '@ui-sdk/react/checkbox';
import { CheckIcon, MinusIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { checkboxStyles } from './checkbox.styles.js';

const styles = checkboxStyles();

export { createCheckboxController } from '@ui-sdk/react/checkbox';
export type { CheckboxController, CheckedState } from '@ui-sdk/react/checkbox';

type SdkCheckboxProps = ComponentProps<typeof Sdk.Checkbox>;

export type CheckboxProps = Loose<SdkCheckboxProps>;

/**
 * On ui-sdk: a button and the hidden native checkbox the form submits. `checked` is
 * `true`, `false` or `"indeterminate"` (a partly chosen group), and `onCheckedChange`
 * gets the same `CheckedState`; a press always makes it `true` or `false`. Its `data-slot`
 * is `checkbox`, the indicator's `checkbox-indicator`.
 *
 * Without children it draws its indicator (a tick, a dash); children replace it.
 */
export function Checkbox({ className, children, ...props }: CheckboxProps) {
  return (
    <Sdk.Checkbox {...defined(props)} className={mergeClass(styles.root(), className)}>
      {children ?? <CheckboxIndicator />}
    </Sdk.Checkbox>
  );
}

type SdkIndicatorProps = ComponentProps<typeof Sdk.CheckboxIndicator>;

/** A tick when checked, a dash when indeterminate (pass children to replace both). */
export function CheckboxIndicator({ className, children, ...props }: Loose<SdkIndicatorProps>) {
  return (
    <Sdk.CheckboxIndicator
      {...defined(props)}
      className={mergeClass(styles.indicator(), className)}
    >
      {children ?? (
        <>
          <CheckIcon className={cn(styles.glyph(), 'in-data-indeterminate:hidden')} />
          <MinusIcon className={cn(styles.glyph(), 'hidden in-data-indeterminate:block')} />
        </>
      )}
    </Sdk.CheckboxIndicator>
  );
}
