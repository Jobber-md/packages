'use client';

import * as Sdk from '@ui-sdk/react/number-input';
import { MinusIcon, PlusIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { ControlSize } from '#/styles/recipes.js';
import { mergeClass } from '#/utils/cn.js';

import { numberInputStyles } from './number-input.styles.js';

const styles = numberInputStyles();

export {
  createNumberInputController,
  NumberInputScrubAreaCursor,
} from '@ui-sdk/react/number-input';
export type { NumberInputController } from '@ui-sdk/react/number-input';

type SdkNumberInputProps = ComponentProps<typeof Sdk.NumberInput>;

export type NumberInputProps = Loose<SdkNumberInputProps> & {
  /** The box's height when it draws its own (no children): sm, md, lg, xl. */
  size?: ControlSize | undefined;
};

/**
 * On ui-sdk. The value is a number or `null` (empty);
 * `onValueChange` runs as a typed number becomes valid and on every step, `onValueCommit`
 * once the typing (Enter, leaving it), a step or a scrub ends. A committed value is clamped
 * to `min`/`max` and snaps to the steps counted from `min` (from 0 without one). It formats
 * in `locale`, else the LocaleProvider's; without either, the page's `lang` once the page is
 * interactive and English on the server. The step buttons are "Decrease" and "Increase" unless named. Its
 * parts' `data-slot` are `number-input`, `number-input-group`,
 * `number-input-control`, `number-input-decrement`…
 *
 * Without children it draws the box: − the input +, named by the Field's label. Children
 * replace it, for a box of one's own:
 *
 * ```tsx
 * <NumberInput value={points} onValueChange={setPoints} min={0} step={0.5}>
 *   <NumberInputGroup>
 *     <NumberInputDecrement />
 *     <NumberInputControl aria-label="Points" />
 *     <NumberInputIncrement />
 *   </NumberInputGroup>
 * </NumberInput>
 * ```
 */
export function NumberInput({ size, className, locale, children, ...props }: NumberInputProps) {
  return (
    <Sdk.NumberInput
      {...defined(props)}
      locale={useLocale(locale)}
      className={mergeClass(styles.root(), className)}
    >
      {children ?? (
        <NumberInputGroup size={size}>
          <NumberInputDecrement />
          <NumberInputControl />
          <NumberInputIncrement />
        </NumberInputGroup>
      )}
    </Sdk.NumberInput>
  );
}

type SdkScrubAreaProps = ComponentProps<typeof Sdk.NumberInputScrubArea>;

export function NumberInputScrubArea({ className, ...props }: Loose<SdkScrubAreaProps>) {
  return (
    <Sdk.NumberInputScrubArea
      {...defined(props)}
      className={mergeClass(styles.scrubArea(), className)}
    />
  );
}

type SdkGroupProps = ComponentProps<typeof Sdk.NumberInputGroup>;

export function NumberInputGroup({
  size,
  className,
  ...props
}: Loose<SdkGroupProps> & { size?: ControlSize | undefined }) {
  return (
    <Sdk.NumberInputGroup
      {...defined(props)}
      className={mergeClass(styles.group({ size }), className)}
    />
  );
}

type SdkControlProps = ComponentProps<typeof Sdk.NumberInputControl>;

export function NumberInputControl({ className, ...props }: Loose<SdkControlProps>) {
  return (
    <Sdk.NumberInputControl
      {...defined(props)}
      className={mergeClass(styles.control(), className)}
    />
  );
}

type SdkDecrementProps = ComponentProps<typeof Sdk.NumberInputDecrement>;

/** Steps down, repeating while held; named "Decrease" unless given another name. */
export function NumberInputDecrement({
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
export function NumberInputIncrement({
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
