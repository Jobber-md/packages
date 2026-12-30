'use client';

import * as Headless from '@ui-sdk/react/meter';
import type { ComponentProps } from 'react';

import { useLocale } from '#/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Given, Loose } from '#/sdk/loose.js';
import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * On ui-sdk. The value reads as a percentage of `min`…`max` by default, for screen readers
 * and MeterValue, in `locale` or the LocaleProvider's: the same in the server's markup and the
 * browser's. Without either, English on the server and the page's language once interactive.
 *
 * `tone` colours the fill, as a Badge's tone does (primary by default); its look is the app's CSS,
 * by `data-tone`. Without children it
 * draws its track and fill, named by `aria-label`; with a MeterLabel or a MeterValue, give the
 * MeterTrack too.
 */
export type MeterProps = Loose<ComponentProps<typeof Headless.Meter>> & {
  /** The fill's colour: primary by default. */
  tone?: Given<SlotVariant<'meter', 'tone'>>;
};

export function Meter({ tone, locale, children, ...props }: MeterProps) {
  return (
    <Headless.Meter data-tone={tone} {...defined(props)} locale={useLocale(locale)}>
      {children ?? (
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      )}
    </Headless.Meter>
  );
}

export function MeterLabel(props: Loose<ComponentProps<typeof Headless.MeterLabel>>) {
  return <Headless.MeterLabel {...defined(props)} />;
}

export function MeterValue(props: Loose<ComponentProps<typeof Headless.MeterValue>>) {
  return <Headless.MeterValue {...defined(props)} />;
}

export function MeterTrack(props: Loose<ComponentProps<typeof Headless.MeterTrack>>) {
  return <Headless.MeterTrack {...defined(props)} />;
}

export function MeterIndicator(props: Loose<ComponentProps<typeof Headless.MeterIndicator>>) {
  return <Headless.MeterIndicator {...defined(props)} />;
}
