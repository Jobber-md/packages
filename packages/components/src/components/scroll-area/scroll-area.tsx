'use client';

import * as Headless from '@ui-sdk/react/scroll-area';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

export {
  createScrollAreaController,
  ScrollAreaContent,
  ScrollAreaCorner,
} from '@ui-sdk/react/scroll-area';
export type { ScrollAreaController } from '@ui-sdk/react/scroll-area';

export type ScrollAreaProps = Loose<ComponentProps<typeof Headless.ScrollArea>> &
  Look<'scroll-area'> & {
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
export function ScrollArea({ orientation, label, children, ...props }: ScrollAreaProps) {
  return (
    <Headless.ScrollArea {...defined(withLook('scroll-area', props))}>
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
          {orientation === 'both' ? <Headless.ScrollAreaCorner /> : null}
          {props.stickToEnd ? <ScrollAreaScrollToEnd /> : null}
        </>
      ) : (
        children
      )}
    </Headless.ScrollArea>
  );
}

export function ScrollAreaViewport(
  props: Loose<ComponentProps<typeof Headless.ScrollAreaViewport>>,
) {
  return <Headless.ScrollAreaViewport {...defined(props)} />;
}

export function ScrollAreaScrollbar(
  props: Loose<ComponentProps<typeof Headless.ScrollAreaScrollbar>>,
) {
  return <Headless.ScrollAreaScrollbar {...defined(props)} />;
}

export function ScrollAreaThumb(props: Loose<ComponentProps<typeof Headless.ScrollAreaThumb>>) {
  return <Headless.ScrollAreaThumb {...defined(props)} />;
}

export type ScrollAreaScrollToEndProps = Loose<
  ComponentProps<typeof Headless.ScrollAreaScrollToEnd>
> & {
  /** What the button is called for a screen reader: "Scroll to the end" by default. */
  'aria-label'?: string | undefined;
};

/**
 * Brings the view back to the end and, with `stickToEnd`, sticks to it again: a round button
 * at the bottom's middle, shown while the view is away from the end. An arrow, the CSS's, unless given
 * children ("3 new messages").
 */
export function ScrollAreaScrollToEnd({
  'aria-label': label = 'Scroll to the end',
  children,
  ...props
}: ScrollAreaScrollToEndProps) {
  return (
    <Headless.ScrollAreaScrollToEnd aria-label={label} {...defined(props)}>
      {children ?? <span data-slot="scroll-area-scroll-to-end-icon" aria-hidden />}
    </Headless.ScrollAreaScrollToEnd>
  );
}
