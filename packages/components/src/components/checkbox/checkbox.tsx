'use client';

import * as Headless from '@ui-sdk/react/checkbox';
import { CheckIcon, MinusIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
export { createCheckboxController } from '@ui-sdk/react/checkbox';
export type { CheckboxController, CheckedState } from '@ui-sdk/react/checkbox';

type HeadlessCheckboxProps = ComponentProps<typeof Headless.Checkbox>;

export type CheckboxProps = Loose<HeadlessCheckboxProps>;

/**
 * On ui-sdk: a button and the hidden native checkbox the form submits. `checked` is
 * `true`, `false` or `"indeterminate"` (a partly chosen group), and `onCheckedChange`
 * gets the same `CheckedState`; a press always makes it `true` or `false`. Its `data-slot`
 * is `checkbox`, the indicator's `checkbox-indicator`; its look is CSS (checkbox.css).
 *
 * Without children it draws its indicator (a tick, a dash); children replace it.
 */
export function Checkbox({ children, ...props }: CheckboxProps) {
  return (
    <Headless.Checkbox {...defined(props)}>{children ?? <CheckboxIndicator />}</Headless.Checkbox>
  );
}

type HeadlessIndicatorProps = ComponentProps<typeof Headless.CheckboxIndicator>;

/** A tick when checked, a dash when indeterminate (pass children to replace both). */
export function CheckboxIndicator({ children, ...props }: Loose<HeadlessIndicatorProps>) {
  return (
    <Headless.CheckboxIndicator {...defined(props)}>
      {children ?? (
        <>
          <CheckIcon data-slot="checkbox-check" />
          <MinusIcon data-slot="checkbox-dash" />
        </>
      )}
    </Headless.CheckboxIndicator>
  );
}
