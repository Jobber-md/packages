'use client';

import * as Headless from '@ui-sdk/react/button';
import type { ComponentProps } from 'react';

import { Spinner } from '#/components/spinner/spinner.js';
import { useHeldPending } from '#/sdk/held-pending.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import type { Tone } from '#/styles/tone.js';

import type { ButtonRounded, ButtonSize, ButtonVariant } from './button-variants.js';

type HeadlessButtonProps = ComponentProps<typeof Headless.Button>;

export type ButtonProps = Loose<HeadlessButtonProps> & {
  /** How it looks: solid by default. */
  variant?: ButtonVariant | undefined;
  /** What it means, and its colours: primary by default. */
  tone?: Tone | undefined;
  /** 32, 36, 40 or 44 px tall: md by default. */
  size?: ButtonSize | undefined;
  /** A text button's corners (`md`, the default) or round: an icon button's circle, a pill. */
  rounded?: ButtonRounded | undefined;
  /**
   * The spinner it shows while pending, in place of a leading icon; `false` where the children
   * show the wait themselves (`data-show="idle"` / `"pending"`).
   */
  spinner?: boolean | undefined;
  /**
   * Holds it pending from outside, for work it doesn't start itself: a form's submit button
   * while the form sends, a button whose mutation runs elsewhere. The same state as an
   * `onClick` promise gives, and the two make one wait: pending while `loading` is true or
   * its own promise runs, whichever ends later, announced once.
   */
  loading?: boolean | undefined;
};

/**
 * `variant` is how it looks (solid, soft, outline, ghost, or link inside a run of text), `tone`
 * what it means (one of the six, or an app's own), any with any; solid and primary by default.
 * They reach the element as `data-variant`, `data-tone`, `data-size` and `data-rounded`, and its
 * look is CSS (button.css), so a `className` of the app's sits above it, no merging.
 *
 * An icon button is a Button with an `aria-label` and only an icon inside: a square as tall as
 * a text button of its size, round with `rounded="full"`. A corner StatusIndicator may stand
 * beside the icon. A Button with text takes no `aria-label`: its text is its name.
 *
 * ```tsx
 * <Button variant="ghost" tone="neutral" aria-label="Notifications, 3 unread">
 *   <BellIcon aria-hidden />
 *   <StatusIndicator tone="primary" placement="corner" />
 * </Button>
 * ```
 *
 * On ui-sdk. An `onClick` that returns a promise makes the button pending until it settles,
 * and so does `loading` while it is true: `aria-busy`, `data-pending`, presses ignored
 * meanwhile (no double submit; while `loading`, a submit button doesn't submit), and after a
 * second a screen reader hears `pendingAnnouncement`, ui-sdk's "Loading" by default; a spinner
 * stands before the label meanwhile, in place of a leading icon (`spinner={false}`: none), and
 * `state.pending` is true for children, `className`, `style` and `render` that read it. A
 * handler that should not hold the button (it opens something and resolves later) is passed
 * as `() => void handler()`. What a press throws or rejects with is reported as uncaught
 * (sdk/reporting-failures.ts).
 *
 * ```tsx
 * <Button type="submit" loading={form.state.isSubmitting}>Save changes</Button>
 * ```
 *
 * A link through `render={<Link href={…} />}`: ui-sdk tells by the element, no `nativeButton`.
 * Its `data-slot` is ui-sdk's, `button`, and a `data-slot` passed to it, or by a trigger that
 * renders it, gives way to it.
 */
export function Button({
  variant = 'solid',
  tone = 'primary',
  size = 'md',
  rounded = 'md',
  spinner = true,
  loading = false,
  className,
  style,
  render,
  onClick,
  pendingAnnouncement,
  children,
  ...props
}: ButtonProps) {
  const pending = useHeldPending({
    loading,
    disabled: props.disabled,
    onClick: onClick && reportingFailures(onClick),
    pendingAnnouncement,
  });

  return (
    <Headless.Button
      {...defined(props)}
      {...pending.attributes}
      pendingAnnouncement={pending.pendingAnnouncement}
      onClick={pending.onClick}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-rounded={rounded}
      {...(className !== undefined && {
        className:
          typeof className === 'function' ? (state) => className(pending.held(state)) : className,
      })}
      {...(style !== undefined && {
        style: typeof style === 'function' ? (state) => style(pending.held(state)) : style,
      })}
      {...(render !== undefined && {
        render:
          typeof render === 'function'
            ? (renderProps, state) => render(renderProps, pending.held(state))
            : render,
      })}
    >
      {/* Children that are a function of a part's state are the caller's to lay out. */}
      {typeof children === 'function'
        ? (state) => children(pending.held(state))
        : spinner
          ? (state) => (
              <>
                {pending.held(state).pending ? <Spinner /> : null}
                {children}
              </>
            )
          : children}
    </Headless.Button>
  );
}
