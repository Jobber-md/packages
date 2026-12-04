'use client';

import * as Sdk from '@ui-sdk/react/scroll-area';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { scrollAreaStyles } from './scroll-area.styles.js';

const styles = scrollAreaStyles();

export {
  createScrollAreaController,
  ScrollAreaContent,
  ScrollAreaCorner,
} from '@ui-sdk/react/scroll-area';
export type { ScrollAreaController } from '@ui-sdk/react/scroll-area';

export type ScrollAreaProps = Loose<ComponentProps<typeof Sdk.ScrollArea>> & {
  /**
   * The way it scrolls, for the layout it draws itself: the children go in the viewport and
   * a scrollbar goes on each edge that scrolls (`both`: the two and their corner). Without it
   * the children are the parts, for a layout of one's own.
   */
  orientation?: 'vertical' | 'horizontal' | 'both' | undefined;
  /**
   * The viewport's name in the layout it draws: a region a screen reader can find
   * ("Release notes"). Without it the viewport is a plain scroller.
   */
  label?: string | undefined;
};

/**
 * On ui-sdk. The viewport is the native scroller; the scrollbars sit over its edges and
 * show while the pointer is over the area or it scrolls (`type="hover"`, the default),
 * staying 600ms after (`scrollHideDelay`). With `orientation` it draws them itself:
 *
 * ```tsx
 * <ScrollArea orientation="vertical" label="Release notes" className="h-64">
 *   {notes}
 * </ScrollArea>
 * ```
 */
export function ScrollArea({ orientation, label, className, children, ...props }: ScrollAreaProps) {
  return (
    <Sdk.ScrollArea className={mergeClass(styles.root(), className)} {...defined(props)}>
      {orientation ? (
        <>
          <ScrollAreaViewport {...(label ? { role: 'region', 'aria-label': label } : {})}>
            {children}
          </ScrollAreaViewport>
          {orientation === 'horizontal' ? null : (
            <ScrollAreaScrollbar orientation="vertical">
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
          )}
          {orientation === 'vertical' ? null : (
            <ScrollAreaScrollbar orientation="horizontal">
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
          )}
          {orientation === 'both' ? <Sdk.ScrollAreaCorner /> : null}
        </>
      ) : (
        children
      )}
    </Sdk.ScrollArea>
  );
}

export function ScrollAreaViewport({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ScrollAreaViewport>>) {
  return (
    <Sdk.ScrollAreaViewport
      className={mergeClass(styles.viewport(), className)}
      {...defined(props)}
    />
  );
}

export function ScrollAreaScrollbar({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ScrollAreaScrollbar>>) {
  return (
    <Sdk.ScrollAreaScrollbar
      className={mergeClass(styles.scrollbar(), className)}
      {...defined(props)}
    />
  );
}

export function ScrollAreaThumb({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ScrollAreaThumb>>) {
  return (
    <Sdk.ScrollAreaThumb className={mergeClass(styles.thumb(), className)} {...defined(props)} />
  );
}
