'use client';

import * as Headless from '@ui-sdk/react/drawer';
import type { ComponentProps } from 'react';

import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '#/components/scroll-area/scroll-area.js';
import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';
import type { Look } from '#/variants/variant-of.js';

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
export function DrawerBackdrop(props: Loose<ComponentProps<typeof Headless.DrawerBackdrop>>) {
  return <Headless.DrawerBackdrop {...defined(props)} />;
}

/**
 * The sheet itself, without the body: for a layout of its own (the app shell's menu),
 * next to a DrawerBackdrop.
 */
export type DrawerPopupProps = Loose<ComponentProps<typeof Headless.DrawerContent>> &
  Look<'drawer-content'>;

export function DrawerPopup(props: DrawerPopupProps) {
  return <Headless.DrawerContent {...defined(withLook(props))} />;
}

/**
 * Backdrop + sheet + a scroller, for the usual drawer. Props and `className` go to the sheet;
 * the children go in the scroller, a column 16px apart, which scrolls them whole, or keeps the
 * title and actions in view when they have a `DrawerBody`.
 */
export function DrawerContent({ children, ...props }: DrawerPopupProps) {
  return (
    <>
      <DrawerBackdrop />
      <DrawerPopup {...props}>
        {typeof children === 'function' ? (
          (state) => <div data-slot="drawer-scroller">{children(state)}</div>
        ) : (
          <div data-slot="drawer-scroller">{children}</div>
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
export function DrawerBody({ children, ...props }: ComponentProps<typeof ScrollArea>) {
  return (
    <ScrollArea data-drawer-body="" {...props}>
      <ScrollAreaViewport>{children}</ScrollAreaViewport>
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
  'aria-label': label = 'Resize',
  ...props
}: Loose<ComponentProps<typeof Headless.DrawerHandle>>) {
  return <Headless.DrawerHandle aria-label={label} {...defined(props)} />;
}

export function DrawerTitle(props: Loose<ComponentProps<typeof Headless.DrawerTitle>>) {
  return <Headless.DrawerTitle {...defined(props)} />;
}

export function DrawerDescription(props: Loose<ComponentProps<typeof Headless.DrawerDescription>>) {
  return <Headless.DrawerDescription {...defined(props)} />;
}

/** The title and description, one block at the sheet's top. */
export function DrawerHeader(props: ComponentProps<'div'>) {
  return <div data-slot="drawer-header" {...props} />;
}

/** The actions, at the sheet's end: the main one last, on the right (on top on a phone). */
export function DrawerFooter(props: ComponentProps<'div'>) {
  return <div data-slot="drawer-footer" {...props} />;
}

export type DrawerCloseButtonProps = Loose<ComponentProps<typeof Headless.DrawerClose>> & {
  /** What the × is called for a screen reader: "Close" by default. */
  'aria-label'?: string | undefined;
};

/**
 * The × in the sheet's top end corner, which closes it. Write it last in the content: it
 * sits in the corner, and the focus goes to what comes first. Its `data-slot` is
 * `drawer-close-button`, and its look is the app's CSS, the × too, on an empty
 * `drawer-close-icon`; children replace that (an icon or a word of one's own).
 */
export function DrawerCloseButton({
  'aria-label': label = 'Close',
  render,
  children,
  ...props
}: DrawerCloseButtonProps) {
  return (
    <Headless.DrawerClose
      data-close-button=""
      aria-label={label}
      {...defined(props)}
      // ui-sdk's slot is `drawer-close`, any close's (sdk/with-slot.ts).
      render={withSlot('drawer-close-button', 'button', render)}
    >
      {children ?? <span data-slot="drawer-close-icon" aria-hidden />}
    </Headless.DrawerClose>
  );
}

/**
 * The keys that open the drawer, as the person's keyboard shows them (⌘K, Ctrl+K): put it in the
 * trigger that has a `shortcut`, after its text.
 */
export function DrawerShortcut(props: Loose<ComponentProps<typeof Headless.DrawerShortcut>>) {
  return <Headless.DrawerShortcut {...defined(props)} />;
}
