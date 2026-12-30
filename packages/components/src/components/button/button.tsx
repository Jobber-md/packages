'use client';

import { ButtonPart } from './button-part.js';
import type { ButtonProps } from './button-part.js';

export type { ButtonProps, ButtonState } from './button-part.js';

/**
 * `variant` is how it looks (say, `outline`, `ghost`), `tone` what it means (say, `danger`), `size`
 * how tall it is, each by the app's names (`Variants`). They reach the element as they are
 * given, as `data-variant`, `data-tone` and `data-size`, and one not given writes
 * nothing: what a button looks like then is its slot's rule in the app's CSS.
 *
 * An icon button is a Button with an `aria-label` and only an icon inside: an app's CSS
 * tells it by that, for a square as tall as a text button of its size. A corner StatusIndicator may stand
 * beside the icon. A Button with text takes no `aria-label`: its text is its name.
 *
 * ```tsx
 * <Button variant="ghost" tone="neutral" aria-label="Notifications, 3 unread">
 *   <BellIcon aria-hidden />
 *   <StatusIndicator tone="primary" layout="corner" />
 * </Button>
 * ```
 *
 * A native `<button>`, with no ui-sdk part behind it. An `onClick` that returns a promise makes
 * the button pending until it settles, and so does `loading` while it is true: `aria-busy`,
 * `data-pending`, presses ignored meanwhile (no double submit; a pending submit button doesn't
 * submit), and after a second a screen reader hears `pendingAnnouncement`, "Loading" by
 * default; a spinner stands before the label meanwhile, in place of a leading icon, and
 * `state.pending` is true for children, `className`, `style` and `render` that read it.
 * Children that are a function of the state get no spinner: they show the wait themselves.
 * A handler that should not hold the button (it opens something and resolves later) is passed
 * as `() => void handler()`. What a press throws or rejects with is reported as uncaught,
 * as any handler's error.
 *
 * ```tsx
 * <Button type="submit" loading={form.state.isSubmitting}>Save changes</Button>
 * ```
 *
 * `render` is for a link, `render={<Link href={…} />}`: it stays a link, with no `type`, and a
 * disabled one is `aria-disabled`, goes nowhere and leaves the Tab order, unless
 * `focusableWhenDisabled` keeps it there. Its `data-slot` is `button`, and a `data-slot` passed
 * to it, or by a trigger that renders it, gives way to it.
 */
export function Button(props: ButtonProps) {
  return <ButtonPart {...props} slot="button" />;
}
