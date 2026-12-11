'use client';

import * as Sdk from '@ui-sdk/react/progress';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Tone } from '#/styles/tone.js';

/**
 * On ui-sdk. The value reads as a percentage ("66%") by default, for screen readers and
 * ProgressValue, in `locale` or the LocaleProvider's: the same in the server's markup and the
 * browser's. Without either, English on the server and the page's language once interactive,
 * so a ProgressValue on screen would change after hydration ("66 %" in French).
 *
 * `tone` colours the fill, as a Badge's tone does (primary by default); its look is CSS
 * (progress.css), by `data-tone`. Without children it
 * draws its track and fill, named by `aria-label`; with a ProgressLabel or a ProgressValue, give the
 * ProgressTrack too.
 */
export type ProgressProps = Loose<ComponentProps<typeof Sdk.Progress>> & {
  /** The fill's colour: primary by default. */
  tone?: Tone | undefined;
};

export function Progress({ tone = 'primary', locale, children, ...props }: ProgressProps) {
  return (
    <Sdk.Progress data-tone={tone} {...defined(props)} locale={useLocale(locale)}>
      {children ?? (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </Sdk.Progress>
  );
}

export function ProgressLabel(props: Loose<ComponentProps<typeof Sdk.ProgressLabel>>) {
  return <Sdk.ProgressLabel {...defined(props)} />;
}

export function ProgressValue(props: Loose<ComponentProps<typeof Sdk.ProgressValue>>) {
  return <Sdk.ProgressValue {...defined(props)} />;
}

export function ProgressTrack(props: Loose<ComponentProps<typeof Sdk.ProgressTrack>>) {
  return <Sdk.ProgressTrack {...defined(props)} />;
}

export function ProgressIndicator(props: Loose<ComponentProps<typeof Sdk.ProgressIndicator>>) {
  return <Sdk.ProgressIndicator {...defined(props)} />;
}
