'use client';

import * as Headless from '@ui-sdk/react/radio';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import type { RadioVariant } from './radio-variants.js';

type HeadlessRadioProps = ComponentProps<typeof Headless.Radio>;

export type RadioProps = Loose<HeadlessRadioProps> & {
  /** `tile`: a square with its own content (an icon, a swatch) as children, no dot. */
  variant?: RadioVariant | undefined;
};

/**
 * On ui-sdk: a button and the hidden native radio the form submits, inside a RadioGroup.
 * Its `value` is a string. Its `data-slot` is `radio`, the indicator's `radio-indicator`; its look
 * is CSS (radio.css), by `data-variant`.
 */
export function Radio({ variant = 'check', children, ...props }: RadioProps) {
  return (
    <Headless.Radio {...defined(props)} data-variant={variant}>
      {/* A check draws its dot unless given children; a tile holds what it is given. */}
      {children ?? (variant === 'check' ? <RadioIndicator /> : null)}
    </Headless.Radio>
  );
}

type HeadlessIndicatorProps = ComponentProps<typeof Headless.RadioIndicator>;

export function RadioIndicator(props: Loose<HeadlessIndicatorProps>) {
  return <Headless.RadioIndicator {...defined(props)} />;
}
