'use client';

import * as Sdk from '@ui-sdk/react/meter';
import type { ComponentProps } from 'react';

import { mergeClass } from '#/utils/cn.js';

import { meterStyles } from './meter.styles.js';

const styles = meterStyles();

/**
 * On ui-sdk. The value reads as a percentage of `min`…`max` by default, for screen readers
 * and MeterValue, in English in the server's markup and in the page's language once
 * interactive. A MeterValue on screen takes the app's `locale` on the root, so its text
 * doesn't change after hydration.
 */
export function Meter({ className, ...props }: ComponentProps<typeof Sdk.Meter>) {
  return <Sdk.Meter className={mergeClass(styles.root(), className)} {...props} />;
}

export function MeterLabel({ className, ...props }: ComponentProps<typeof Sdk.MeterLabel>) {
  return <Sdk.MeterLabel className={mergeClass(styles.label(), className)} {...props} />;
}

export function MeterValue({ className, ...props }: ComponentProps<typeof Sdk.MeterValue>) {
  return <Sdk.MeterValue className={mergeClass(styles.value(), className)} {...props} />;
}

export function MeterTrack({ className, ...props }: ComponentProps<typeof Sdk.MeterTrack>) {
  return <Sdk.MeterTrack className={mergeClass(styles.track(), className)} {...props} />;
}

export function MeterIndicator({ className, ...props }: ComponentProps<typeof Sdk.MeterIndicator>) {
  return <Sdk.MeterIndicator className={mergeClass(styles.indicator(), className)} {...props} />;
}
