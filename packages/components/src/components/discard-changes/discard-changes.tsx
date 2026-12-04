'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  createConfirm,
} from '#/components/alert-dialog/alert-dialog.js';
import type { Confirm } from '#/components/alert-dialog/alert-dialog.js';
import { Button } from '#/components/button/button.js';
import type { DialogOpenChangeDetails } from '#/components/dialog/dialog.js';

import { leavingLink } from './discard-changes.core.js';

/** What the question is about: closing a dialog's form, or leaving the page. */
export type DiscardKind = 'close' | 'leave';

/** What a guard hands its DiscardChangesDialog: `<DiscardChangesDialog {...guard.dialog} />`. */
export interface DiscardGuardDialog {
  confirm: Confirm<void>;
  kind: DiscardKind;
}

/*
 * Reloading or closing the tab while something would be lost: the browser's own "Leave
 * site?", whose words no page sets. `paused` lets a link the person agreed to leave by go
 * without asking twice.
 */
function useBeforeUnload(changed: boolean, paused?: { current: boolean }) {
  useEffect(() => {
    if (!changed) {
      return;
    }

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!paused?.current) {
        event.preventDefault();
      }
    };

    window.addEventListener('beforeunload', onBeforeUnload);

    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [changed, paused]);
}

/**
 * Asks before a dialog whose form has changes closes: Escape, a press outside, Cancel and
 * the close button alike, and before the tab is reloaded or closed. Every way of closing
 * reaches the root's `onOpenChange`, which the guard wraps: with changes it cancels the
 * close (`details.cancel()`; `dismissible={false}` would let Cancel through) and asks, and
 * closes once the answer is "Discard". A close after a successful submit calls the setter
 * itself: nothing is lost.
 *
 * ```tsx
 * const guard = useDiscardGuard(useFormStore(form, (state) => state.changed));
 *
 * <Dialog open={open} onOpenChange={guard.onOpenChange(setOpen)}>
 *   <DialogContent>
 *     <Form {...form.props}>…</Form>
 *     <DiscardChangesDialog {...guard.dialog} />
 *   </DialogContent>
 * </Dialog>
 * ```
 *
 * The question goes inside the content, so ui-sdk stacks it over the form: Escape there
 * closes the question alone, back to the form.
 */
export function useDiscardGuard(changed: boolean) {
  const [confirm] = useState(() => createConfirm<void>());

  useBeforeUnload(changed);

  return {
    /** The root's `onOpenChange` around the dialog's setter: opening passes, closing asks. */
    onOpenChange:
      (setOpen: (open: boolean) => void) => (open: boolean, details: DialogOpenChangeDetails) => {
        if (open || !changed) {
          setOpen(open);

          return;
        }

        details.cancel();

        void confirm().then((discard) => {
          if (discard) {
            setOpen(false);
          }
        });
      },
    dialog: { confirm, kind: 'close' } satisfies DiscardGuardDialog,
  };
}

export interface LeaveGuardOptions {
  /** Links that stay inside the form (its own tabs, by their address), which leave nothing. */
  stays?: ((to: URL) => boolean) | undefined;
}

/**
 * Asks before the page is left with changes waiting for their Save: a link to another page
 * of the app is held back until the answer, then followed (the app's router takes it as
 * usual), and reloading or closing the tab gets the browser's own "Leave site?". The clicks
 * are caught before the router's, on the document; a click with a modifier (a new tab) or a
 * link to another site passes.
 *
 * ```tsx
 * const leave = useLeaveGuard(changed);
 *
 * <DiscardChangesDialog {...leave.dialog} />
 * ```
 *
 * Going back in the browser's history isn't asked about.
 */
export function useLeaveGuard(changed: boolean, { stays }: LeaveGuardOptions = {}) {
  const [confirm] = useState(() => createConfirm<void>());
  // While the link the person agreed to is followed: neither this nor the tab's question.
  const following = useRef(false);
  // The newest `stays`, read as a click comes: a function written inline is new each render.
  const leaving = useEffectEvent((event: MouseEvent) => leavingLink(event, stays));

  useBeforeUnload(changed, following);

  useEffect(() => {
    if (!changed) {
      return;
    }

    following.current = false;

    const onClick = (event: MouseEvent) => {
      if (following.current) {
        return;
      }

      const anchor = leaving(event);

      if (!anchor) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      void confirm().then((leave) => {
        if (leave) {
          following.current = true;
          anchor.click();
        }
      });
    };

    document.addEventListener('click', onClick, { capture: true });

    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [changed, confirm]);

  return { dialog: { confirm, kind: 'leave' } satisfies DiscardGuardDialog };
}

/** Its words, each English by default and the app's in another language. */
export interface DiscardTexts {
  /** "Discard changes?" closing a dialog, "Leave this page?" leaving the page. */
  title?: string | undefined;
  description?: string | undefined;
  /** The answer that keeps them: "Keep editing", or "Stay". */
  keepLabel?: string | undefined;
  /** The answer that loses them: "Discard", or "Leave". */
  discardLabel?: string | undefined;
}

const defaults: Record<DiscardKind, Required<DiscardTexts>> = {
  close: {
    title: 'Discard changes?',
    description: 'What you changed here will be lost.',
    keepLabel: 'Keep editing',
    discardLabel: 'Discard',
  },
  leave: {
    title: 'Leave this page?',
    description: 'What you changed here and haven’t saved will be lost.',
    keepLabel: 'Stay',
    discardLabel: 'Leave',
  },
};

/**
 * The question of a guard (`useDiscardGuard`, `useLeaveGuard`), an alert dialog on its
 * `createConfirm`: keeping the changes is the first answer, which takes the focus, and
 * Escape; losing them is the danger one, which an agent may not press without a person.
 */
export function DiscardChangesDialog({
  confirm,
  kind,
  ...texts
}: DiscardGuardDialog & DiscardTexts) {
  const words = { ...defaults[kind], ...definedTexts(texts) };

  return (
    <AlertDialog controller={confirm.controller}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{words.title}</AlertDialogTitle>
          <AlertDialogDescription>{words.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="outline" tone="neutral" />}>
            {words.keepLabel}
          </AlertDialogClose>
          <AlertDialogAction tone="danger" data-agent-confirm="Throws away the unsaved changes">
            {words.discardLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/* The texts given, without the ones passed as `undefined`, which keep the default. */
function definedTexts(texts: DiscardTexts): DiscardTexts {
  return Object.fromEntries(Object.entries(texts).filter(([, value]) => value !== undefined));
}
