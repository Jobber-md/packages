'use client';

import * as Sdk from '@ui-sdk/react/progress';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { progressStyles } from './progress.styles.js';

const styles = progressStyles();

/**
 * On ui-sdk. The value reads as a percentage ("66%") by default, for screen readers and
 * ProgressValue, in `locale` or the LocaleProvider's: the same in the server's markup and the
 * browser's. Without either, English on the server and the page's language once interactive,
 * so a ProgressValue on screen would change after hydration ("66 %" in French).
 *
 * `tone` colours the fill, as a Badge's tone does (primary by default). Without children it
 * draws its track and fill, named by `aria-label`; with a ProgressLabel or a ProgressValue, give the
 * ProgressTrack too.
 */
export type ProgressProps = Loose<ComponentProps<typeof Sdk.Progress>> &
  Pick<VariantProps<typeof progressStyles>, 'tone'>;

export function Progress({ tone, className, locale, children, ...props }: ProgressProps) {
  return (
    <Sdk.Progress
      className={mergeClass(styles.root({ tone }), className)}
      {...defined(props)}
      locale={useLocale(locale)}
    >
      {children ?? (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </Sdk.Progress>
  );
}

export function ProgressLabel({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ProgressLabel>>) {
  return (
    <Sdk.ProgressLabel {...defined(props)} className={mergeClass(styles.label(), className)} />
  );
}

export function ProgressValue({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ProgressValue>>) {
  return (
    <Sdk.ProgressValue {...defined(props)} className={mergeClass(styles.value(), className)} />
  );
}

export function ProgressTrack({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ProgressTrack>>) {
  return (
    <Sdk.ProgressTrack {...defined(props)} className={mergeClass(styles.track(), className)} />
  );
}

export function ProgressIndicator({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ProgressIndicator>>) {
  return (
    <Sdk.ProgressIndicator
      {...defined(props)}
      className={mergeClass(styles.indicator(), className)}
    />
  );
}
