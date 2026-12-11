'use client';

import * as Sdk from '@ui-sdk/react/meter';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Tone } from '#/styles/tone.js';

/**
 * On ui-sdk. The value reads as a percentage of `min`…`max` by default, for screen readers
 * and MeterValue, in `locale` or the LocaleProvider's: the same in the server's markup and the
 * browser's. Without either, English on the server and the page's language once interactive.
 *
 * `tone` colours the fill, as a Badge's tone does (primary by default); its look is CSS
 * (meter.css), by `data-tone`. Without children it
 * draws its track and fill, named by `aria-label`; with a MeterLabel or a MeterValue, give the
 * MeterTrack too.
 */
export type MeterProps = Loose<ComponentProps<typeof Sdk.Meter>> & {
  /** The fill's colour: primary by default. */
  tone?: Tone | undefined;
};

export function Meter({ tone = 'primary', locale, children, ...props }: MeterProps) {
  return (
    <Sdk.Meter data-tone={tone} {...defined(props)} locale={useLocale(locale)}>
      {children ?? (
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      )}
    </Sdk.Meter>
  );
}

export function MeterLabel(props: Loose<ComponentProps<typeof Sdk.MeterLabel>>) {
  return <Sdk.MeterLabel {...defined(props)} />;
}

export function MeterValue(props: Loose<ComponentProps<typeof Sdk.MeterValue>>) {
  return <Sdk.MeterValue {...defined(props)} />;
}

export function MeterTrack(props: Loose<ComponentProps<typeof Sdk.MeterTrack>>) {
  return <Sdk.MeterTrack {...defined(props)} />;
}

export function MeterIndicator(props: Loose<ComponentProps<typeof Sdk.MeterIndicator>>) {
  return <Sdk.MeterIndicator {...defined(props)} />;
}
