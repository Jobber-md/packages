'use client';

import * as Headless from '@ui-sdk/react/number-input';
import type { ComponentProps } from 'react';

import { useLocale } from '#/locale/locale.js';
import { splitLook, withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

export {
  createNumberInputController,
  NumberInputScrubAreaCursor,
} from '@ui-sdk/react/number-input';
export type { NumberInputController } from '@ui-sdk/react/number-input';

type HeadlessNumberInputProps = ComponentProps<typeof Headless.NumberInput>;

/** The look is the box's, when it draws its own (no children). */
export type NumberInputProps = Loose<HeadlessNumberInputProps> & Look<'number-input-group'>;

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
 *
 * Its look is the app's CSS, by the group's `data-*`.
 */
export function NumberInput({ locale, children, ...others }: NumberInputProps) {
  const [look, props] = splitLook('number-input-group', others);

  return (
    <Headless.NumberInput {...defined(props)} locale={useLocale(locale)}>
      {children ?? (
        <NumberInputGroup {...look}>
          <NumberInputDecrement />
          <NumberInputControl />
          <NumberInputIncrement />
        </NumberInputGroup>
      )}
    </Headless.NumberInput>
  );
}

type HeadlessScrubAreaProps = ComponentProps<typeof Headless.NumberInputScrubArea>;

export function NumberInputScrubArea(props: Loose<HeadlessScrubAreaProps>) {
  return <Headless.NumberInputScrubArea {...defined(props)} />;
}

type HeadlessGroupProps = ComponentProps<typeof Headless.NumberInputGroup>;

export function NumberInputGroup(props: Loose<HeadlessGroupProps> & Look<'number-input-group'>) {
  return <Headless.NumberInputGroup {...defined(withLook('number-input-group', props))} />;
}

type HeadlessControlProps = ComponentProps<typeof Headless.NumberInputControl>;

export function NumberInputControl(props: Loose<HeadlessControlProps>) {
  return <Headless.NumberInputControl {...defined(props)} />;
}

type HeadlessDecrementProps = ComponentProps<typeof Headless.NumberInputDecrement>;

/** Steps down, repeating while held; named "Decrease" unless given another name. */
export function NumberInputDecrement({
  children,
  'aria-label': label = 'Decrease',
  ...props
}: Loose<HeadlessDecrementProps>) {
  return (
    <Headless.NumberInputDecrement {...defined(props)} aria-label={label}>
      {children ?? <span data-slot="number-input-decrement-icon" aria-hidden />}
    </Headless.NumberInputDecrement>
  );
}

type HeadlessIncrementProps = ComponentProps<typeof Headless.NumberInputIncrement>;

/** Steps up, repeating while held; named "Increase" unless given another name. */
export function NumberInputIncrement({
  children,
  'aria-label': label = 'Increase',
  ...props
}: Loose<HeadlessIncrementProps>) {
  return (
    <Headless.NumberInputIncrement {...defined(props)} aria-label={label}>
      {children ?? <span data-slot="number-input-increment-icon" aria-hidden />}
    </Headless.NumberInputIncrement>
  );
}
