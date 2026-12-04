'use client';

import * as Sdk from '@ui-sdk/react/meter';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { mergeClass } from '#/utils/cn.js';

import { meterStyles } from './meter.styles.js';

const styles = meterStyles();

/**
 * On ui-sdk. The value reads as a percentage of `min`…`max` by default, for screen readers
 * and MeterValue, in `locale` or the LocaleProvider's: the same in the server's markup and the
 * browser's. Without either, English on the server and the page's language once interactive.
 */
export function Meter({ className, locale, ...props }: ComponentProps<typeof Sdk.Meter>) {
  return (
    <Sdk.Meter
      className={mergeClass(styles.root(), className)}
      {...props}
      locale={useLocale(locale)}
    />
  );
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
