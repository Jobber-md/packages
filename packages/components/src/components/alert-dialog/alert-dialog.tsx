'use client';

import * as Headless from '@ui-sdk/react/alert-dialog';
import type { ComponentProps, ReactNode } from 'react';

import { Spinner } from '#/components/spinner/spinner.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { withSlot } from '#/sdk/with-slot.js';

import type { AlertDialogActionTone, AlertDialogSize } from './alert-dialog-variants.js';

export {
  AlertDialogClose,
  AlertDialogTrigger,
  createAlertDialogController,
  createConfirm,
} from '@ui-sdk/react/alert-dialog';
export type { AlertDialogController } from '@ui-sdk/react/alert-dialog';

/** What `createConfirm<Payload>()` returns: `confirm(payload)`, and its `controller`. */
export type Confirm<Payload> = ReturnType<typeof Headless.createConfirm<Payload>>;

/**
 * The root. A screen reader hears `pendingAnnouncement` (ui-sdk's "Loading" by default) once
 * an AlertDialogAction has been waiting for a second.
 *
 * On ui-sdk: the backdrop and the content sit in the browser's top layer, in place, without
 * a portal or a viewport; the rest of the page is inert while it's open. Opening focuses
 * the first AlertDialogClose (the AlertDialogCancel); an outside press never closes it,
 * Escape does.
 * Each part sets the same `data-slot` as ours would (`alert-dialog-content`, …).
 *
 * A question asked from a handler (a row's menu item, a form's submit) is a confirm:
 * `createConfirm<Payload>()` once per owner, its `controller` on the AlertDialog, and the
 * content a function of the state, reading `state.payload`. `await confirm(payload)`
 * resolves `true` when AlertDialogAction (`value="confirm"`) closes it. The work itself
 * goes in AlertDialogAction's `action`: the dialog waits for it and stays on a failure.
 */
export function AlertDialog(props: Loose<ComponentProps<typeof Headless.AlertDialog>>) {
  return <Headless.AlertDialog {...defined(props)} />;
}

export function AlertDialogBackdrop(
  props: Loose<ComponentProps<typeof Headless.AlertDialogBackdrop>>,
) {
  return <Headless.AlertDialogBackdrop {...defined(props)} />;
}

/**
 * Backdrop + content in one, for the usual alert dialog. Props go to the content. `Payload`
 * types `state.payload` when the children are a function of the state (a confirm's question).
 */
export function AlertDialogContent<Payload = unknown>({
  size,
  ...props
}: ComponentProps<typeof Headless.AlertDialogContent<Payload>> & {
  /** sm 24rem, for a short question with its answers side by side; md 32rem in the theme, as without one. */
  size?: AlertDialogSize | undefined;
}) {
  return (
    <>
      <AlertDialogBackdrop />
      <Headless.AlertDialogContent<Payload> data-size={size} {...defined(props)} />
    </>
  );
}

/** The title and description, as one block at the top. */
export function AlertDialogHeader(props: ComponentProps<'div'>) {
  return <div data-slot="alert-dialog-header" {...props} />;
}

export function AlertDialogTitle(props: Loose<ComponentProps<typeof Headless.AlertDialogTitle>>) {
  return <Headless.AlertDialogTitle {...defined(props)} />;
}

export function AlertDialogDescription(
  props: Loose<ComponentProps<typeof Headless.AlertDialogDescription>>,
) {
  return <Headless.AlertDialogDescription {...defined(props)} />;
}

/** The actions: the main one last, so it ends up on the right (and on top on a phone). */
export function AlertDialogFooter(props: ComponentProps<'div'>) {
  return <div data-slot="alert-dialog-footer" {...props} />;
}

export type AlertDialogCancelProps = Omit<
  Loose<ComponentProps<typeof Headless.AlertDialogClose>>,
  'value' | 'action'
>;

/**
 * The declining answer: "Cancel" unless given its text. It comes before the AlertDialogAction,
 * and closes the dialog with nothing done (a confirm resolves `false`). An outline button in the
 * theme, by its slot, `alert-dialog-cancel`.
 */
export function AlertDialogCancel({
  children = 'Cancel',
  render,
  ...props
}: AlertDialogCancelProps) {
  return (
    <Headless.AlertDialogClose
      {...defined(props)}
      // ui-sdk's slot is `alert-dialog-close`, any close's: the element takes ours, which
      // alert-dialog.css draws as an outline button (sdk/with-slot.ts).
      render={withSlot('alert-dialog-cancel', 'button', render)}
    >
      {children}
    </Headless.AlertDialogClose>
  );
}

/** What an action rejects with when it failed and has said so itself: nothing to report. */
const declined = Symbol('declined');

export interface AlertDialogActionProps extends Omit<
  Loose<ComponentProps<typeof Headless.AlertDialogClose>>,
  'value' | 'action' | 'children'
> {
  /** `danger` for what deletes, archives or takes something away; the theme's primary without one. */
  tone?: AlertDialogActionTone | undefined;
  /**
   * The work, run inside the dialog. It resolves `true` once done, and the dialog closes;
   * `false` when it failed and has said why (a toast), and the dialog stays open for another
   * try or Cancel. Meanwhile the button shows a spinner and is `aria-busy`, nothing but the
   * controller closes the dialog, and a screen reader hears the root's `pendingAnnouncement`
   * after a second. What it throws is reported (the console, the window's `error` event).
   * Without it the button is only the agreeing answer: a confirm resolves `true`.
   */
  action?: (() => Promise<boolean>) | undefined;
  children?: ReactNode;
}

/**
 * The agreeing answer, `value="confirm"`: AlertDialogCancel comes before it, so that one
 * takes the focus. A solid button in the theme, by its slot, `alert-dialog-action`.
 *
 * What asks a person to confirm asks an agent too: the button carries `data-agent-confirm`,
 * so ui-sdk's agent bridge refuses to press it ("Needs a person") unless the person allowed
 * it. Empty, ui-sdk says "This needs a person." beside the button's name; a sentence of what it does goes in
 * `data-agent-confirm="…"` where the name doesn't say it.
 */
export function AlertDialogAction({
  tone,
  action,
  render,
  children,
  ...props
}: AlertDialogActionProps) {
  const run = action
    ? async () => {
        // What it throws is reported like a button's (sdk/reporting-failures.ts).
        const done = await reportingFailures(action)();

        if (!done) {
          // A rejection keeps the dialog open (ui-sdk keeps it in the part's `error`).
          throw declined;
        }
      }
    : undefined;

  return (
    <Headless.AlertDialogClose
      value="confirm"
      data-agent-confirm=""
      data-tone={tone}
      {...(run && { action: run })}
      {...defined(props)}
      // Its slot is its own, not any close's (sdk/with-slot.ts): alert-dialog.css draws it.
      render={withSlot('alert-dialog-action', 'button', render)}
    >
      {(state) => (
        <>
          {state.pending ? <Spinner /> : null}
          {children}
        </>
      )}
    </Headless.AlertDialogClose>
  );
}

/**
 * The keys that open the question, as the person's keyboard shows them (⌘K, Ctrl+K): put it in the
 * trigger that has a `shortcut`, after its text.
 */
export function AlertDialogShortcut(
  props: Loose<ComponentProps<typeof Headless.AlertDialogShortcut>>,
) {
  return <Headless.AlertDialogShortcut {...defined(props)} />;
}
