'use client';

import * as Sdk from '@ui-sdk/react/drawer';
import type { ComponentProps } from 'react';

import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '#/components/scroll-area/scroll-area.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { drawerStyles } from './drawer.styles.js';

const styles = drawerStyles();

export {
  createDrawerController,
  /**
   * On ui-sdk: a dialog presented as a sheet from an edge (`side`, "bottom" by default), in
   * the browser's top layer, in place, without a portal or a viewport. It follows the finger
   * and closes on a swipe toward its edge; a drawer opened inside a dialog or another drawer
   * joins its stack. Each part sets its own `data-slot` (`drawer-trigger`, `drawer-content`, …).
   *
   * ```tsx
   * <Drawer side="right">
   *   <DrawerTrigger render={<Button />}>…</DrawerTrigger>
   *   <DrawerContent>
   *     <DrawerTitle>…</DrawerTitle>
   *     …
   *   </DrawerContent>
   * </Drawer>
   * ```
   */
  Drawer,
  DrawerClose,
  DrawerTrigger,
} from '@ui-sdk/react/drawer';
export type { DrawerController, DrawerSide } from '@ui-sdk/react/drawer';

/** Dims the page; the drawer sets its opacity as the sheet moves. */
export function DrawerBackdrop({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.DrawerBackdrop>>) {
  return (
    <Sdk.DrawerBackdrop className={mergeClass(styles.backdrop(), className)} {...defined(props)} />
  );
}

/**
 * The sheet itself, without the body: for a layout of its own (the app shell's menu),
 * next to a DrawerBackdrop.
 */
export function DrawerPopup({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.DrawerContent>>) {
  return (
    <Sdk.DrawerContent className={mergeClass(styles.popup(), className)} {...defined(props)} />
  );
}

/**
 * Backdrop + sheet + a scroller, for the usual drawer. Props and `className` go to the sheet;
 * the children go in the scroller, a column 16px apart, which scrolls them whole, or keeps the
 * title and actions in view when they have a `DrawerBody`.
 */
export function DrawerContent({
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.DrawerContent>>) {
  return (
    <>
      <DrawerBackdrop />
      <DrawerPopup {...props}>
        {typeof children === 'function' ? (
          (state) => (
            <div data-slot="drawer-scroller" className={styles.scroller()}>
              {children(state)}
            </div>
          )
        ) : (
          <div data-slot="drawer-scroller" className={styles.scroller()}>
            {children}
          </div>
        )}
      </DrawerPopup>
    </>
  );
}

/**
 * What scrolls, inside `DrawerContent` between the title and the actions: with a body the
 * panel stops scrolling whole, the title and actions stay in view and only this part
 * scrolls. Hairlines and keyboard as in `DialogBody`. `className` goes to the scroll area;
 * lay the content out in a child of its own. A `<form>` around the parts keeps the column:
 * `flex min-h-0 flex-col` (or `contents`).
 */
export function DrawerBody({ className, children, ...props }: ComponentProps<typeof ScrollArea>) {
  return (
    <ScrollArea data-drawer-body="" className={mergeClass(styles.body(), className)} {...props}>
      <ScrollAreaViewport className={styles.bodyViewport()}>{children}</ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  );
}

/**
 * The grab bar at the sheet's top edge: a press moves it to its next snap point, ↑ ↓, Home and
 * End choose one. A button named "Resize" unless given an `aria-label`.
 */
export function DrawerHandle({
  className,
  'aria-label': label = 'Resize',
  ...props
}: Loose<ComponentProps<typeof Sdk.DrawerHandle>>) {
  return (
    <Sdk.DrawerHandle
      aria-label={label}
      className={mergeClass(styles.handle(), className)}
      {...defined(props)}
    />
  );
}

export function DrawerTitle({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.DrawerTitle>>) {
  return <Sdk.DrawerTitle className={mergeClass(styles.title(), className)} {...defined(props)} />;
}

export function DrawerDescription({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.DrawerDescription>>) {
  return (
    <Sdk.DrawerDescription
      className={mergeClass(styles.description(), className)}
      {...defined(props)}
    />
  );
}
