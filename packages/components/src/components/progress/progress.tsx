'use client';

import * as Sdk from '@ui-sdk/react/progress';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { mergeClass } from '#/utils/cn.js';

import { progressStyles } from './progress.styles.js';

const styles = progressStyles();

/**
 * On ui-sdk. The value reads as a percentage ("66%") by default, for screen readers and
 * ProgressValue, in `locale` or the LocaleProvider's: the same in the server's markup and the
 * browser's. Without either, English on the server and the page's language once interactive,
 * so a ProgressValue on screen would change after hydration ("66 %" in French).
 */
export function Progress({ className, locale, ...props }: ComponentProps<typeof Sdk.Progress>) {
  return (
    <Sdk.Progress
      className={mergeClass(styles.root(), className)}
      {...props}
      locale={useLocale(locale)}
    />
  );
}

export function ProgressLabel({ className, ...props }: ComponentProps<typeof Sdk.ProgressLabel>) {
  return <Sdk.ProgressLabel className={mergeClass(styles.label(), className)} {...props} />;
}

export function ProgressValue({ className, ...props }: ComponentProps<typeof Sdk.ProgressValue>) {
  return <Sdk.ProgressValue className={mergeClass(styles.value(), className)} {...props} />;
}

export function ProgressTrack({ className, ...props }: ComponentProps<typeof Sdk.ProgressTrack>) {
  return <Sdk.ProgressTrack className={mergeClass(styles.track(), className)} {...props} />;
}

export function ProgressIndicator({
  className,
  ...props
}: ComponentProps<typeof Sdk.ProgressIndicator>) {
  return <Sdk.ProgressIndicator className={mergeClass(styles.indicator(), className)} {...props} />;
}
