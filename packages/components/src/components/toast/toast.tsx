'use client';

import * as Sdk from '@ui-sdk/react/toast';
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
  XIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { toastStyles } from './toast.styles.js';

const styles = toastStyles();

export type { ToastData, ToastOptions, ToastType } from '@ui-sdk/react/toast';

type ToastMessage = ReactNode | Sdk.ToastOptions<ReactNode>;

/**
 * What the app calls: ui-sdk's toaster without `toasts` and `subscribe`, which only a region
 * reads, so `toast` can't be handed to a `ToastRegion` (that one takes the queue itself).
 */
type AppToaster = ((message: ToastMessage, options?: Sdk.ToastOptions<ReactNode>) => string) &
  Omit<Sdk.Toaster<ReactNode>, 'toasts' | 'subscribe'>;

/*
 * Our own queue rather than ui-sdk's shared `toast`:
 * it carries our defaults, and this one and the region always come from the same copy of
 * `@ui-sdk/core`. Before 0.1.0-beta.14 a second copy in the page (a dev reload after upgrading
 * it) made a region with the shared one throw "Expected a toaster from createToaster()"
 * (vercel-labs/ui#908).
 */
const queue = Sdk.createToaster<ReactNode>();

/** As ui-sdk tells a toast's options from its title: a plain object that isn't an element. */
function isOptions(value: unknown): value is Sdk.ToastOptions<ReactNode> {
  return (
    typeof value === 'object' &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype &&
    !('$$typeof' in value)
  );
}

/**
 * The toast's options, an error's lasting until it's closed (ui-sdk's
 * advice for what must be read): ui-sdk's toaster takes one duration for every type, so an
 * error that doesn't name its own gets `Infinity` here.
 */
function withErrorDuration(
  message: ToastMessage,
  options?: Sdk.ToastOptions<ReactNode>,
  type?: Sdk.ToastType,
): Sdk.ToastOptions<ReactNode> {
  const merged = { ...(isOptions(message) ? message : { title: message }), ...options };
  const error = (type ?? merged.type) === 'error' && merged.duration === undefined;

  return error ? { ...merged, duration: Infinity } : merged;
}

/** An error's id from its text, or none for a title or description that isn't plain text. */
function errorId({ title, description }: Sdk.ToastOptions<ReactNode>) {
  const texts = [title, description].filter((text) => text !== undefined && text !== null);
  const plain = texts.every((text) => typeof text === 'string' || typeof text === 'number');

  return title !== undefined && plain ? `error:${texts.join('\n')}` : undefined;
}

/**
 * A new toast's options, as `withErrorDuration` gives them. An error without an `id` of its own
 * gets one from its text, so the same error again (Save pressed twice while the API is down)
 * updates the toast already shown, which ui-sdk announces again, in its place, instead of
 * stacking a copy (a toast with a showing toast's `id` updates it).
 */
function newToast(
  message: ToastMessage,
  options?: Sdk.ToastOptions<ReactNode>,
  type?: Sdk.ToastType,
): Sdk.ToastOptions<ReactNode> {
  const merged = withErrorDuration(message, options, type);
  const id = (type ?? merged.type) === 'error' && merged.id === undefined && errorId(merged);

  return id ? { ...merged, id } : merged;
}

/**
 * The app's toasts: `toast.success(title, { description })`, `.error`, `.info`, `.warning`,
 * `.loading`, `toast.promise(…)`, `toast.update(id, …)`, `toast.dismiss(id?)`. Success, info
 * and warning stay five seconds, an error until it's closed, a loading toast until it's
 * updated; timers pause while the pointer or focus is in the region and while the page is
 * hidden. The same error twice is one toast. Client code only: a server component gets a
 * reference it can't call.
 *
 * On ui-sdk: `toast` below is the app's queue. Call it from anywhere in client code (an event
 * handler, a hook, plain code); it returns the toast's id. `<Toaster />`, placed once in each
 * root layout, shows the queue in the browser's top layer, above modal dialogs, with no
 * provider, portal or viewport, so nothing re-renders the page when a toast comes or goes.
 * F6 moves focus to the newest toast and back, Escape closes it; errors are announced
 * assertively and the rest politely, so no call sets `priority`, and an error stays until
 * it's closed, so no call sets `duration` for one.
 *
 * ```tsx
 * toast.success('Saved');
 * toast.error(t(`errors.${codeKey(result.code)}`), { description: file.name });
 * const id = toast.loading('Importing…');  then  toast.update(id, { type: 'success', title });
 * ```
 *
 * A region of our own: `ToastRegion` with the parts, as `Toaster` builds it. Each part sets
 * its own `data-slot` (`toast-region`, `toast`, `toast-title`, …).
 */
export const toast: AppToaster = Object.assign(
  (message: ToastMessage, options?: Sdk.ToastOptions<ReactNode>) =>
    queue(newToast(message, options)),
  {
    // ui-sdk's toaster declares these as methods, but each is a function of its own that never
    // reads `this`: lint's unbound-method can't know that.
    // oxlint-disable typescript/unbound-method
    success: queue.success,
    info: queue.info,
    warning: queue.warning,
    loading: queue.loading,
    dismiss: queue.dismiss,
    // oxlint-enable typescript/unbound-method
    error: (message: ToastMessage, options?: Sdk.ToastOptions<ReactNode>) =>
      queue.error(newToast(message, options, 'error')),
    // A loading toast turned into an error stays too.
    update: (id: string, message: ToastMessage) => queue.update(id, withErrorDuration(message)),
    promise: <Value,>(
      promise: Promise<Value> | (() => Promise<Value>),
      messages: Parameters<Sdk.Toaster<ReactNode>['promise']>[1],
      options?: Sdk.ToastOptions<ReactNode>,
    ) => {
      const { error } = messages;

      return queue.promise<Value>(
        promise,
        error === undefined
          ? messages
          : {
              ...messages,
              error: (reason: unknown) =>
                withErrorDuration(typeof error === 'function' ? error(reason) : error, {}, 'error'),
            },
        options,
      );
    },
  },
);

/**
 * Shows the toasts of `toast`, or of the `toaster` given: top centre under the header, full
 * width on phones, the newest on top, three at a time. `side` and `align` default to the top
 * edge's middle, which its styles are made for (only a swipe up dismisses). It stays in sight
 * over menus and popovers too, its × at the row's end (toast.styles.ts). Its name is
 * `aria-label`, "Messages" by default (not the bell's "Notifications"); what a pending action
 * announces is `pendingAnnouncement`, ui-sdk's "Loading" by default.
 */
export function ToastRegion({
  className,
  toaster = queue,
  side = 'top',
  align = 'center',
  'aria-label': label = 'Messages',
  ...props
}: Loose<ComponentProps<typeof Sdk.ToastRegion>>) {
  return (
    <Sdk.ToastRegion
      toaster={toaster}
      side={side}
      align={align}
      className={mergeClass(styles.region(), className)}
      aria-label={label}
      {...defined(props)}
    />
  );
}

/**
 * The app's toasts, once in each root layout: a close button first unless the toast can't be
 * dismissed, then icon, title, description, the action and a cancel button when the toast has
 * one. What a screen reader hears is English unless given: the region's name (`label`,
 * "Messages") and the × (`closeLabel`, "Close message").
 */
export function Toaster({
  label,
  closeLabel = 'Close message',
}: {
  label?: string | undefined;
  closeLabel?: string | undefined;
}) {
  return (
    <ToastRegion {...(label !== undefined && { 'aria-label': label })}>
      {(item) => (
        <Toast>
          <ToastContent>
            <ToastIcon type={item.type} />
            <ToastBody>
              <ToastTitle />
              <ToastDescription />
            </ToastBody>
            <ToastAction />
            {item.cancel && (
              <Sdk.ToastClose
                className={styles.action()}
                {...(item.cancel.onCancel ? { action: item.cancel.onCancel } : {})}
              >
                {item.cancel.label}
              </Sdk.ToastClose>
            )}
            {/* Last in the row, at its end: the toast stays over popups, so it is always closable. */}
            {item.dismissible !== false && <ToastClose aria-label={closeLabel} />}
          </ToastContent>
        </Toast>
      )}
    </ToastRegion>
  );
}

/** One toast. Swipe it up, or press Escape on it, to dismiss it. */
export function Toast({ className, ...props }: Loose<ComponentProps<typeof Sdk.Toast>>) {
  return <Sdk.Toast className={mergeClass(styles.root(), className)} {...defined(props)} />;
}

/** The toast's row: icon, body, action and close button. Hidden behind the newest toast. */
export function ToastContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="toast-content" className={cn(styles.content(), className)} {...props} />;
}

const icons: Partial<Record<Sdk.ToastType, { Icon: LucideIcon; className: string }>> = {
  success: { Icon: CircleCheckIcon, className: 'text-success' },
  error: { Icon: CircleAlertIcon, className: 'text-danger' },
  warning: { Icon: TriangleAlertIcon, className: 'text-warning' },
  info: { Icon: InfoIcon, className: 'text-info' },
  loading: {
    Icon: LoaderCircleIcon,
    className: 'animate-spin text-neutral-muted motion-reduce:animate-none',
  },
};

/**
 * The icon of a toast's type (`toast.error(…)`): success, error, warning, info, loading.
 * Nothing for `default`. Decorative: the title says it.
 */
export function ToastIcon({
  type,
  className,
  ...props
}: ComponentProps<'svg'> & { type: Sdk.ToastType | undefined }) {
  const icon = type ? icons[type] : undefined;

  if (!icon) {
    return null;
  }

  return (
    <icon.Icon
      data-slot="toast-icon"
      aria-hidden
      className={cn(styles.icon(), icon.className, className)}
      {...props}
    />
  );
}

/** Title and description, next to the icon. */
export function ToastBody({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="toast-body" className={cn(styles.body(), className)} {...props} />;
}

/** The toast's title; without children, the toast's own. */
export function ToastTitle({ className, ...props }: Loose<ComponentProps<typeof Sdk.ToastTitle>>) {
  return <Sdk.ToastTitle className={mergeClass(styles.title(), className)} {...defined(props)} />;
}

/** The toast's description; without children, the toast's own, or nothing. */
export function ToastDescription({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ToastDescription>>) {
  return (
    <Sdk.ToastDescription
      className={mergeClass(styles.description(), className)}
      {...defined(props)}
    />
  );
}

/**
 * The toast's action, like Undo; without children, its label, and nothing for a toast
 * without one. A Promise from its handler keeps the toast open and the button pending.
 */
export function ToastAction({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ToastAction>>) {
  return <Sdk.ToastAction className={mergeClass(styles.action(), className)} {...defined(props)} />;
}

/** Dismisses the toast; a cross unless given children. Needs an `aria-label` then. */
export function ToastClose({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.ToastClose>>) {
  return (
    <Sdk.ToastClose className={mergeClass(styles.close(), className)} {...defined(props)}>
      {children ?? <XIcon aria-hidden className="size-icon-sm" />}
    </Sdk.ToastClose>
  );
}
