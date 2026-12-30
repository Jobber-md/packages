'use client';

import * as Headless from '@ui-sdk/react/radio';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Given, Loose } from '#/sdk/loose.js';

import type { RadioVariant } from './radio-variants.js';

type HeadlessRadioProps = ComponentProps<typeof Headless.Radio>;

export type RadioProps = Loose<HeadlessRadioProps> & {
  /** `tile` in the theme: a square with its own content (an icon, a swatch) as children, no dot. */
  variant?: Given<RadioVariant>;
};

/**
 * On ui-sdk: a button and the hidden native radio the form submits, inside a RadioGroup.
 * Its `value` is a string. Its `data-slot` is `radio`, the indicator's `radio-indicator`; its look
 * is CSS (radio.css), by `data-variant`.
 */
export function Radio({ variant, children, ...props }: RadioProps) {
  return (
    <Headless.Radio {...defined(props)} data-variant={variant}>
      {/* Its dot unless given children; the theme hides it in a tile, which holds what it is given. */}
      {children ?? <RadioIndicator />}
    </Headless.Radio>
  );
}

type HeadlessIndicatorProps = ComponentProps<typeof Headless.RadioIndicator>;

export function RadioIndicator(props: Loose<HeadlessIndicatorProps>) {
  return <Headless.RadioIndicator {...defined(props)} />;
}
