'use client';

import * as Sdk from '@ui-sdk/react/dialog';
import type { ComponentProps } from 'react';

import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '#/components/scroll-area/scroll-area.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { dialogStyles } from './dialog.styles.js';

const styles = dialogStyles();

export { createDialogController, DialogClose, DialogTrigger } from '@ui-sdk/react/dialog';
export type { DialogController, DialogOpenChangeDetails } from '@ui-sdk/react/dialog';

type SdkDialogProps = ComponentProps<typeof Sdk.Dialog>;

/**
 * The root. ui-sdk's options don't take an explicit `undefined` under
 * `exactOptionalPropertyTypes` (an upstream type issue), and a dialog that may be opened from
 * elsewhere passes on a `controller` it may not have: this one takes it and sets it only
 * when there is one.
 *
 * On ui-sdk: the backdrop and the dialog sit in the browser's top layer, in place, without
 * a portal or a viewport; the rest of the page is inert while it's open. A dialog opened
 * inside another (the discard-changes prompt, an alert dialog) joins its stack: Escape and
 * an outside press close the topmost one only. Each part sets its own `data-slot`
 * (`dialog-trigger`, `dialog-content`, …).
 *
 * ```tsx
 * <Dialog open={open} onOpenChange={setOpen}>
 *   <DialogTrigger render={<Button />}>…</DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>…</DialogTitle>
 *     </DialogHeader>
 *     …
 *   </DialogContent>
 * </Dialog>
 * ```
 *
 * Opened from elsewhere (a menu item): `const [dialog] = useState(() => createDialogController())`,
 * `<Dialog controller={dialog}>` and `dialog.open()`, or `<DialogTrigger controller={dialog}>`.
 */
export function Dialog({
  controller,
  ...props
}: Omit<SdkDialogProps, 'controller'> & { controller?: SdkDialogProps['controller'] | undefined }) {
  return <Sdk.Dialog {...props} {...(controller ? { controller } : {})} />;
}

export function DialogBackdrop({ className, ...props }: ComponentProps<typeof Sdk.DialogBackdrop>) {
  return <Sdk.DialogBackdrop className={mergeClass(styles.backdrop(), className)} {...props} />;
}

/**
 * The dialog itself, without the body: for a layout of its own (a window whose parts
 * scroll, the command menu), next to a DialogBackdrop.
 */
export function DialogPopup({ className, ...props }: ComponentProps<typeof Sdk.DialogContent>) {
  return <Sdk.DialogContent className={mergeClass(styles.popup(), className)} {...props} />;
}

/**
 * Backdrop + popup + a scroller, for the usual dialog. Props and `className` go to the popup
 * (`max-w-xl`); the children go in the scroller, which scrolls them whole, or keeps the header
 * and footer in view when they have a `DialogBody`.
 */
export function DialogContent({ children, ...props }: ComponentProps<typeof Sdk.DialogContent>) {
  return (
    <>
      <DialogBackdrop />
      <DialogPopup {...props}>
        {typeof children === 'function' ? (
          (state) => (
            <div data-slot="dialog-scroller" className={styles.scroller()}>
              {children(state)}
            </div>
          )
        ) : (
          <div data-slot="dialog-scroller" className={styles.scroller()}>
            {children}
          </div>
        )}
      </DialogPopup>
    </>
  );
}

/** The title and description, as one block at the top. */
export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-header" className={cn(styles.header(), className)} {...props} />;
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof Sdk.DialogTitle>) {
  return <Sdk.DialogTitle className={mergeClass(styles.title(), className)} {...props} />;
}

export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof Sdk.DialogDescription>) {
  return (
    <Sdk.DialogDescription className={mergeClass(styles.description(), className)} {...props} />
  );
}

/**
 * What scrolls, between `DialogHeader` and `DialogFooter`: with a body the popup is no
 * taller than the screen, the header and footer stay in view and only this part scrolls
 * (a dialog without one scrolls whole, as before). A hairline under the header and over
 * the footer shows while there is more that way; the keyboard scrolls it once focused.
 * `className` goes to the scroll area; lay the content out in a child of its own.
 *
 * A `<form>` around the header, body and footer keeps the column: give it
 * `flex min-h-0 flex-col` (or `contents`), or the body grows with its content and the
 * popup scrolls nowhere.
 */
export function DialogBody({ className, children, ...props }: ComponentProps<typeof ScrollArea>) {
  return (
    <ScrollArea data-dialog-body="" className={mergeClass(styles.body(), className)} {...props}>
      <ScrollAreaViewport className={styles.bodyViewport()}>{children}</ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  );
}

/** The actions: the main one last, so it ends up on the right (and on top on a phone). */
export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-footer" className={cn(styles.footer(), className)} {...props} />;
}
