'use client';

import * as Sdk from '@ui-sdk/react/radio';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { radioStyles } from './radio.styles.js';

const styles = radioStyles();

type SdkRadioProps = ComponentProps<typeof Sdk.Radio>;

export type RadioProps = Loose<SdkRadioProps> & {
  /** `tile`: a square with its own content (an icon, a swatch) as children, no dot. */
  appearance?: 'check' | 'tile' | undefined;
};

/**
 * On ui-sdk: a button and the hidden native radio the form submits, inside a RadioGroup.
 * Its `value` is a string. Its `data-slot` is `radio`, the indicator's `radio-indicator`.
 */
export function Radio({ appearance = 'check', className, children, ...props }: RadioProps) {
  return (
    <Sdk.Radio
      {...defined(props)}
      data-appearance={appearance}
      className={mergeClass(styles.root({ appearance }), className)}
    >
      {/* A check draws its dot unless given children; a tile holds what it is given. */}
      {children ?? (appearance === 'check' ? <RadioIndicator /> : null)}
    </Sdk.Radio>
  );
}

type SdkIndicatorProps = ComponentProps<typeof Sdk.RadioIndicator>;

export function RadioIndicator({ className, ...props }: Loose<SdkIndicatorProps>) {
  return (
    <Sdk.RadioIndicator {...defined(props)} className={mergeClass(styles.indicator(), className)} />
  );
}
