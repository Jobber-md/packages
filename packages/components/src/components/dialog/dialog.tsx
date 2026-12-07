'use client';

import * as Sdk from '@ui-sdk/react/dialog';
import { XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { IconButton } from '#/components/icon-button/icon-button.js';
import type { IconButtonProps } from '#/components/icon-button/icon-button.js';
import { kbdStyles } from '#/components/kbd/kbd.styles.js';
import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '#/components/scroll-area/scroll-area.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { dialogStyles } from './dialog.styles.js';

const styles = dialogStyles();

export { createDialogController, DialogClose, DialogTrigger } from '@ui-sdk/react/dialog';
export type { DialogController, DialogOpenChangeDetails } from '@ui-sdk/react/dialog';

/**
 * The root, on ui-sdk: the backdrop and the dialog sit in the browser's top layer, in place, without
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
 *     <DialogCloseButton />
 *   </DialogContent>
 * </Dialog>
 * ```
 *
 * Opened from elsewhere (a menu item): `const [dialog] = useState(() => createDialogController())`,
 * `<Dialog controller={dialog}>` and `dialog.open()`, or `<DialogTrigger controller={dialog}>`.
 */
export function Dialog(props: Loose<ComponentProps<typeof Sdk.Dialog>>) {
  return <Sdk.Dialog {...defined(props)} />;
}

export function DialogBackdrop({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.DialogBackdrop>>) {
  return (
    <Sdk.DialogBackdrop className={mergeClass(styles.backdrop(), className)} {...defined(props)} />
  );
}

/**
 * The dialog itself, without the body: for a layout of its own (a window whose parts
 * scroll, the command menu), next to a DialogBackdrop.
 */
export type DialogPopupProps = Loose<ComponentProps<typeof Sdk.DialogContent>> & {
  /** How wide it may grow: sm 24rem, md 32rem (the default), lg 42rem, xl 56rem, 2xl 72rem. */
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | undefined;
};

export function DialogPopup({ size, className, ...props }: DialogPopupProps) {
  return (
    <Sdk.DialogContent
      className={mergeClass(styles.popup({ size }), className)}
      {...defined(props)}
    />
  );
}

/**
 * Backdrop + popup + a scroller, for the usual dialog. Props and `className` go to the popup
 * (`size`, 32rem by default); the children go in the scroller, which scrolls them whole, or keeps the header
 * and footer in view when they have a `DialogBody`.
 */
export function DialogContent({ children, ...props }: DialogPopupProps) {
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

export function DialogTitle({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.DialogTitle>>) {
  return <Sdk.DialogTitle className={mergeClass(styles.title(), className)} {...defined(props)} />;
}

export function DialogDescription({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.DialogDescription>>) {
  return (
    <Sdk.DialogDescription
      className={mergeClass(styles.description(), className)}
      {...defined(props)}
    />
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

export type DialogCloseButtonProps = Omit<IconButtonProps, 'aria-label' | 'children'> & {
  /** What the × is called for a screen reader: "Close" by default. */
  'aria-label'?: string | undefined;
};

/**
 * The × in the dialog's top end corner, which closes it. Write it last in the content: it
 * sits in the corner, and the focus goes to what comes first.
 */
export function DialogCloseButton({
  'aria-label': label = 'Close',
  className,
  ...props
}: DialogCloseButtonProps) {
  return (
    <Sdk.DialogClose
      data-close-button=""
      render={
        <IconButton
          size="sm"
          {...props}
          aria-label={label}
          className={mergeClass(styles.close(), className)}
        />
      }
    >
      <XIcon aria-hidden />
    </Sdk.DialogClose>
  );
}

/**
 * The keys that open the dialog, as the person's keyboard shows them (⌘K, Ctrl+K): put it in the
 * trigger that has a `shortcut`, after its text.
 */
export function DialogShortcut({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.DialogShortcut>>) {
  return <Sdk.DialogShortcut {...defined(props)} className={mergeClass(kbdStyles(), className)} />;
}
