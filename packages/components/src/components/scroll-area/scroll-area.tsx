'use client';

import * as Sdk from '@ui-sdk/react/scroll-area';
import { ArrowDownIcon } from 'lucide-react';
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
   * a scrollbar goes on each edge that scrolls (`both`: the two and their corner); with
   * `stickToEnd`, the button back to the end too. Without it the children are the parts, for a
   * layout of one's own.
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
 *
 * A chat or a log: `stickToEnd` starts at the bottom and keeps what arrives in view until the
 * reader scrolls up, and ScrollAreaScrollToEnd brings it back. Its viewport is a log, so a
 * screen reader hears what is added:
 *
 * ```tsx
 * <ScrollArea orientation="vertical" stickToEnd className="h-96">
 *   <ol role="log" aria-label="Messages">{messages}</ol>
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
          {props.stickToEnd ? <ScrollAreaScrollToEnd /> : null}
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

export type ScrollAreaScrollToEndProps = Loose<ComponentProps<typeof Sdk.ScrollAreaScrollToEnd>> & {
  /** What the button is called for a screen reader: "Scroll to the end" by default. */
  'aria-label'?: string | undefined;
};

/**
 * Brings the view back to the end and, with `stickToEnd`, sticks to it again: a round button
 * at the bottom's middle, shown while the view is away from the end. An arrow unless given
 * children ("3 new messages").
 */
export function ScrollAreaScrollToEnd({
  'aria-label': label = 'Scroll to the end',
  className,
  children,
  ...props
}: ScrollAreaScrollToEndProps) {
  return (
    <Sdk.ScrollAreaScrollToEnd
      aria-label={label}
      className={mergeClass(styles.scrollToEnd(), className)}
      {...defined(props)}
    >
      {children ?? <ArrowDownIcon aria-hidden />}
    </Sdk.ScrollAreaScrollToEnd>
  );
}
