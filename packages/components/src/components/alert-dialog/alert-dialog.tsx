'use client';

import * as Sdk from '@ui-sdk/react/alert-dialog';
import type { ComponentProps, ReactNode } from 'react';

import { buttonStyles } from '#/components/button/button.styles.js';
import { kbdStyles } from '#/components/kbd/kbd.styles.js';
import { Spinner } from '#/components/spinner/spinner.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { alertDialogStyles } from './alert-dialog.styles.js';

const styles = alertDialogStyles();

export {
  AlertDialogClose,
  AlertDialogTrigger,
  createAlertDialogController,
  createConfirm,
} from '@ui-sdk/react/alert-dialog';
export type { AlertDialogController } from '@ui-sdk/react/alert-dialog';

/** What `createConfirm<Payload>()` returns: `confirm(payload)`, and its `controller`. */
export type Confirm<Payload> = ReturnType<typeof Sdk.createConfirm<Payload>>;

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
export function AlertDialog(props: Loose<ComponentProps<typeof Sdk.AlertDialog>>) {
  return <Sdk.AlertDialog {...defined(props)} />;
}

export function AlertDialogBackdrop({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AlertDialogBackdrop>>) {
  return (
    <Sdk.AlertDialogBackdrop
      className={mergeClass(styles.backdrop(), className)}
      {...defined(props)}
    />
  );
}

/**
 * Backdrop + content in one, for the usual alert dialog. Props go to the content. `Payload`
 * types `state.payload` when the children are a function of the state (a confirm's question).
 */
export function AlertDialogContent<Payload = unknown>({
  size,
  className,
  ...props
}: ComponentProps<typeof Sdk.AlertDialogContent<Payload>> & {
  /** sm 24rem, for a short question with its answers side by side; md 32rem (the default). */
  size?: 'sm' | 'md' | undefined;
}) {
  return (
    <>
      <AlertDialogBackdrop />
      <Sdk.AlertDialogContent<Payload>
        className={mergeClass(styles.content({ size }), className)}
        {...defined(props)}
      />
    </>
  );
}

/** The title and description, as one block at the top. */
export function AlertDialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="alert-dialog-header" className={cn(styles.header(), className)} {...props} />
  );
}

export function AlertDialogTitle({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AlertDialogTitle>>) {
  return (
    <Sdk.AlertDialogTitle className={mergeClass(styles.title(), className)} {...defined(props)} />
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AlertDialogDescription>>) {
  return (
    <Sdk.AlertDialogDescription
      className={mergeClass(styles.description(), className)}
      {...defined(props)}
    />
  );
}

/** The actions: the main one last, so it ends up on the right (and on top on a phone). */
export function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="alert-dialog-footer" className={cn(styles.footer(), className)} {...props} />
  );
}

export type AlertDialogCancelProps = Omit<
  Loose<ComponentProps<typeof Sdk.AlertDialogClose>>,
  'value' | 'action'
>;

/**
 * The declining answer, an outline button: "Cancel" unless given its text. It comes before
 * the AlertDialogAction, and closes the dialog with nothing done (a confirm resolves `false`).
 */
export function AlertDialogCancel({
  className,
  children = 'Cancel',
  ...props
}: AlertDialogCancelProps) {
  return (
    <Sdk.AlertDialogClose
      className={mergeClass(buttonStyles({ variant: 'outline', tone: 'neutral' }), className)}
      {...defined(props)}
    >
      {children}
    </Sdk.AlertDialogClose>
  );
}

/** What an action rejects with when it failed and has said so itself: nothing to report. */
const declined = Symbol('declined');

export interface AlertDialogActionProps extends Omit<
  Loose<ComponentProps<typeof Sdk.AlertDialogClose>>,
  'value' | 'action' | 'children'
> {
  /** Primary by default; `danger` for what deletes, archives or takes something away. */
  tone?: 'primary' | 'danger' | undefined;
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
 * The agreeing answer, `value="confirm"`, as a solid button: AlertDialogCancel comes
 * before it, so it takes the focus.
 *
 * What asks a person to confirm asks an agent too: the button carries `data-agent-confirm`,
 * so ui-sdk's agent bridge refuses to press it ("Needs a person") unless the person allowed
 * it (`__uiAgent.allowConfirmed` in next dev). Empty, ui-sdk says "This needs a
 * person." beside the button's name; a sentence of what it does goes in
 * `data-agent-confirm="…"` where the name doesn't say it.
 */
export function AlertDialogAction({
  tone,
  action,
  className,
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
    <Sdk.AlertDialogClose
      value="confirm"
      data-agent-confirm=""
      className={mergeClass(buttonStyles({ tone }), className)}
      {...(run && { action: run })}
      {...defined(props)}
    >
      {(state) => (
        <>
          {state.pending ? <Spinner /> : null}
          {children}
        </>
      )}
    </Sdk.AlertDialogClose>
  );
}

/**
 * The keys that open the question, as the person's keyboard shows them (⌘K, Ctrl+K): put it in the
 * trigger that has a `shortcut`, after its text.
 */
export function AlertDialogShortcut({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AlertDialogShortcut>>) {
  return (
    <Sdk.AlertDialogShortcut {...defined(props)} className={mergeClass(kbdStyles(), className)} />
  );
}
