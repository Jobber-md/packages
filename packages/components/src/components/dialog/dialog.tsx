'use client';

import * as Headless from '@ui-sdk/react/dialog';
import type { ComponentProps } from 'react';

import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '#/components/scroll-area/scroll-area.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';

import type { DialogSize } from './dialog-variants.js';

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
export function Dialog(props: Loose<ComponentProps<typeof Headless.Dialog>>) {
  return <Headless.Dialog {...defined(props)} />;
}

export function DialogBackdrop(props: Loose<ComponentProps<typeof Headless.DialogBackdrop>>) {
  return <Headless.DialogBackdrop {...defined(props)} />;
}

/**
 * The dialog itself, without the body: for a layout of its own (a window whose parts
 * scroll, the command menu), next to a DialogBackdrop.
 */
export type DialogPopupProps = Loose<ComponentProps<typeof Headless.DialogContent>> & {
  /** How wide it may grow: sm 24rem, md 32rem (as without one), lg 42rem, xl 56rem, 2xl 72rem in the theme. */
  size?: DialogSize | undefined;
};

export function DialogPopup({ size, ...props }: DialogPopupProps) {
  return <Headless.DialogContent data-size={size} {...defined(props)} />;
}

/**
 * Backdrop + popup + a scroller, for the usual dialog. Props and `className` go to the popup
 * (`size`, 32rem in the theme without one); the children go in the scroller, which scrolls them whole, or keeps the header
 * and footer in view when they have a `DialogBody`.
 */
export function DialogContent({ children, ...props }: DialogPopupProps) {
  return (
    <>
      <DialogBackdrop />
      <DialogPopup {...props}>
        {typeof children === 'function' ? (
          (state) => <div data-slot="dialog-scroller">{children(state)}</div>
        ) : (
          <div data-slot="dialog-scroller">{children}</div>
        )}
      </DialogPopup>
    </>
  );
}

/** The title and description, as one block at the top. */
export function DialogHeader(props: ComponentProps<'div'>) {
  return <div data-slot="dialog-header" {...props} />;
}

export function DialogTitle(props: Loose<ComponentProps<typeof Headless.DialogTitle>>) {
  return <Headless.DialogTitle {...defined(props)} />;
}

export function DialogDescription(props: Loose<ComponentProps<typeof Headless.DialogDescription>>) {
  return <Headless.DialogDescription {...defined(props)} />;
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
export function DialogBody({ children, ...props }: ComponentProps<typeof ScrollArea>) {
  return (
    <ScrollArea data-dialog-body="" {...props}>
      <ScrollAreaViewport>{children}</ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  );
}

/** The actions: the main one last, so it ends up on the right (and on top on a phone). */
export function DialogFooter(props: ComponentProps<'div'>) {
  return <div data-slot="dialog-footer" {...props} />;
}

export type DialogCloseButtonProps = Loose<ComponentProps<typeof Headless.DialogClose>> & {
  /** What the × is called for a screen reader: "Close" by default. */
  'aria-label'?: string | undefined;
};

/**
 * The × in the dialog's top end corner, which closes it. Write it last in the content: it
 * sits in the corner, and the focus goes to what comes first. Its `data-slot` is
 * `dialog-close-button`, and its look is CSS (dialog.css), the × too, on an empty
 * `dialog-close-icon`; children replace that (an icon or a word of one's own).
 */
export function DialogCloseButton({
  'aria-label': label = 'Close',
  render,
  children,
  ...props
}: DialogCloseButtonProps) {
  return (
    <Headless.DialogClose
      data-close-button=""
      aria-label={label}
      {...defined(props)}
      // ui-sdk's slot is `dialog-close`, any close's (sdk/with-slot.ts).
      render={withSlot('dialog-close-button', 'button', render)}
    >
      {children ?? <span data-slot="dialog-close-icon" aria-hidden />}
    </Headless.DialogClose>
  );
}

/**
 * The keys that open the dialog, as the person's keyboard shows them (⌘K, Ctrl+K): put it in the
 * trigger that has a `shortcut`, after its text.
 */
export function DialogShortcut(props: Loose<ComponentProps<typeof Headless.DialogShortcut>>) {
  return <Headless.DialogShortcut {...defined(props)} />;
}
