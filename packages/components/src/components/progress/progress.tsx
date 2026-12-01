'use client';

import * as Sdk from '@ui-sdk/react/progress';
import type { ComponentProps } from 'react';

import { mergeClass } from '#/utils/cn.js';

import { progressStyles } from './progress.styles.js';

/*
 * On ui-sdk. The value reads as a percentage ("66%") by default, for screen readers and
 * ProgressValue, in English in the server's markup and in the page's language once
 * interactive. A ProgressValue on screen takes the app's `locale` on the root, so its text
 * doesn't change after hydration ("66 %" in ro and ru).
 */

const styles = progressStyles();

export function Progress({ className, ...props }: ComponentProps<typeof Sdk.Progress>) {
  return <Sdk.Progress className={mergeClass(styles.root(), className)} {...props} />;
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
