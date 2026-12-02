'use client';

import * as Sdk from '@ui-sdk/react/number-input';
import { MinusIcon, PlusIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { numberFieldStyles } from './number-field.styles.js';

const styles = numberFieldStyles();

export {
  createNumberInputController,
  type NumberInputController,
  NumberInputScrubAreaCursor as NumberFieldScrubAreaCursor,
} from '@ui-sdk/react/number-input';

type SdkNumberFieldProps = ComponentProps<typeof Sdk.NumberInput>;

export type NumberFieldProps = Loose<SdkNumberFieldProps>;

/**
 * On ui-sdk's NumberInput, under our names. The value is a number or `null` (empty);
 * `onValueChange` runs as a typed number becomes valid and on every step, `onValueCommit`
 * once the typing (Enter, leaving it), a step or a scrub ends. A committed value is clamped
 * to `min`/`max` and snaps to the steps counted from `min` (from 0 without one). It formats
 * in `locale`; without one, ui-sdk takes the page's `lang` once the page is interactive and
 * English on the server. The step buttons are "Decrease" and "Increase" unless named. Its
 * parts' `data-slot` are `number-input`, `number-input-group`,
 * `number-input-control`, `number-input-decrement`…
 *
 * ```tsx
 * <NumberField value={points} onValueChange={setPoints} min={0} step={0.5}>
 *   <NumberFieldGroup>
 *     <NumberFieldDecrement />
 *     <NumberFieldInput aria-label="Points" />
 *     <NumberFieldIncrement />
 *   </NumberFieldGroup>
 * </NumberField>
 * ```
 */
export function NumberField({ className, ...props }: NumberFieldProps) {
  return <Sdk.NumberInput {...defined(props)} className={mergeClass(styles.root(), className)} />;
}

type SdkScrubAreaProps = ComponentProps<typeof Sdk.NumberInputScrubArea>;

export function NumberFieldScrubArea({ className, ...props }: Loose<SdkScrubAreaProps>) {
  return (
    <Sdk.NumberInputScrubArea
      {...defined(props)}
      className={mergeClass(styles.scrubArea(), className)}
    />
  );
}

type SdkGroupProps = ComponentProps<typeof Sdk.NumberInputGroup>;

export function NumberFieldGroup({ className, ...props }: Loose<SdkGroupProps>) {
  return (
    <Sdk.NumberInputGroup {...defined(props)} className={mergeClass(styles.group(), className)} />
  );
}

type SdkControlProps = ComponentProps<typeof Sdk.NumberInputControl>;

export function NumberFieldInput({ className, ...props }: Loose<SdkControlProps>) {
  return (
    <Sdk.NumberInputControl {...defined(props)} className={mergeClass(styles.input(), className)} />
  );
}

type SdkDecrementProps = ComponentProps<typeof Sdk.NumberInputDecrement>;

/** Steps down, repeating while held; named "Decrease" unless given another name. */
export function NumberFieldDecrement({
  className,
  children,
  'aria-label': label = 'Decrease',
  ...props
}: Loose<SdkDecrementProps>) {
  return (
    <Sdk.NumberInputDecrement
      {...defined(props)}
      aria-label={label}
      className={mergeClass(styles.decrement(), className)}
    >
      {children ?? <MinusIcon aria-hidden className="size-icon-md" />}
    </Sdk.NumberInputDecrement>
  );
}

type SdkIncrementProps = ComponentProps<typeof Sdk.NumberInputIncrement>;

/** Steps up, repeating while held; named "Increase" unless given another name. */
export function NumberFieldIncrement({
  className,
  children,
  'aria-label': label = 'Increase',
  ...props
}: Loose<SdkIncrementProps>) {
  return (
    <Sdk.NumberInputIncrement
      {...defined(props)}
      aria-label={label}
      className={mergeClass(styles.increment(), className)}
    >
      {children ?? <PlusIcon aria-hidden className="size-icon-md" />}
    </Sdk.NumberInputIncrement>
  );
}
