'use client';

import * as Sdk from '@ui-sdk/react/scroll-area';
import type { ComponentProps } from 'react';

import { mergeClass } from '#/utils/cn.js';

import { scrollAreaStyles } from './scroll-area.styles.js';

const styles = scrollAreaStyles();

export {
  createScrollAreaController,
  ScrollAreaContent,
  ScrollAreaCorner,
} from '@ui-sdk/react/scroll-area';
export type { ScrollAreaController } from '@ui-sdk/react/scroll-area';

/**
 * On ui-sdk. The viewport is the native scroller; the scrollbars sit over its edges and
 * show while the pointer is over the area or it scrolls (`type="hover"`, the default),
 * staying 600ms after (`scrollHideDelay`).
 */
export function ScrollArea({ className, ...props }: ComponentProps<typeof Sdk.ScrollArea>) {
  return <Sdk.ScrollArea className={mergeClass(styles.root(), className)} {...props} />;
}

export function ScrollAreaViewport({
  className,
  ...props
}: ComponentProps<typeof Sdk.ScrollAreaViewport>) {
  return <Sdk.ScrollAreaViewport className={mergeClass(styles.viewport(), className)} {...props} />;
}

export function ScrollAreaScrollbar({
  className,
  ...props
}: ComponentProps<typeof Sdk.ScrollAreaScrollbar>) {
  return (
    <Sdk.ScrollAreaScrollbar className={mergeClass(styles.scrollbar(), className)} {...props} />
  );
}

export function ScrollAreaThumb({
  className,
  ...props
}: ComponentProps<typeof Sdk.ScrollAreaThumb>) {
  return <Sdk.ScrollAreaThumb className={mergeClass(styles.thumb(), className)} {...props} />;
}
