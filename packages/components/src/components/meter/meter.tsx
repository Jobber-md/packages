'use client';

import * as Sdk from '@ui-sdk/react/meter';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { meterStyles } from './meter.styles.js';

const styles = meterStyles();

/**
 * On ui-sdk. The value reads as a percentage of `min`…`max` by default, for screen readers
 * and MeterValue, in `locale` or the LocaleProvider's: the same in the server's markup and the
 * browser's. Without either, English on the server and the page's language once interactive.
 *
 * `tone` colours the fill, as a Badge's tone does (primary by default). Without children it
 * draws its track and fill, named by `aria-label`; with a MeterLabel or a MeterValue, give the
 * MeterTrack too.
 */
export type MeterProps = Loose<ComponentProps<typeof Sdk.Meter>> &
  Pick<VariantProps<typeof meterStyles>, 'tone'>;

export function Meter({ tone, className, locale, children, ...props }: MeterProps) {
  return (
    <Sdk.Meter
      className={mergeClass(styles.root({ tone }), className)}
      {...defined(props)}
      locale={useLocale(locale)}
    >
      {children ?? (
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      )}
    </Sdk.Meter>
  );
}

export function MeterLabel({ className, ...props }: Loose<ComponentProps<typeof Sdk.MeterLabel>>) {
  return <Sdk.MeterLabel {...defined(props)} className={mergeClass(styles.label(), className)} />;
}

export function MeterValue({ className, ...props }: Loose<ComponentProps<typeof Sdk.MeterValue>>) {
  return <Sdk.MeterValue {...defined(props)} className={mergeClass(styles.value(), className)} />;
}

export function MeterTrack({ className, ...props }: Loose<ComponentProps<typeof Sdk.MeterTrack>>) {
  return <Sdk.MeterTrack {...defined(props)} className={mergeClass(styles.track(), className)} />;
}

export function MeterIndicator({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.MeterIndicator>>) {
  return (
    <Sdk.MeterIndicator {...defined(props)} className={mergeClass(styles.indicator(), className)} />
  );
}
