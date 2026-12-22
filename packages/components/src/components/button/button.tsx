'use client';

import { announce } from '@ui-sdk/core';
import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { useEffect, useState } from 'react';
import type { MouseEvent, ReactNode, Ref } from 'react';

import { Spinner } from '#/components/spinner/spinner.js';
import type { Loose } from '#/sdk/loose.js';
import { isPromiseLike } from '#/sdk/reporting-failures.js';
import type { Tone } from '#/styles/tone.js';

import type { ButtonRounded, ButtonSize, ButtonVariant } from './button-variants.js';

/** What `className`, `style`, `render` and children of a function read. */
export type ButtonState = {
  /** Disabled by `disabled`; a running press shows in `pending` instead. */
  disabled: boolean;
  /** While `loading` is true or the promise the last press returned runs. */
  pending: boolean;
};

export type ButtonProps = Loose<Omit<PartProps<'button', ButtonState>, 'onClick'>> & {
  /** How it looks: the theme's base look, solid, without one. */
  variant?: ButtonVariant | undefined;
  /** What it means, and its colours: the theme's primary without one. */
  tone?: Tone | undefined;
  /** 32, 36, 40 or 44 px tall in the theme: md without one. */
  size?: ButtonSize | undefined;
  /** A text button's corners (`md`, as without one) or round: an icon button's circle, a pill. */
  rounded?: ButtonRounded | undefined;
  /**
   * Holds it pending from outside, for work it doesn't start itself: a form's submit button
   * while the form sends, a button whose mutation runs elsewhere. The same state as an
   * `onClick` promise gives, and the two make one wait: pending while `loading` is true or
   * its own promise runs, whichever ends later, announced once.
   */
  loading?: boolean | undefined;
  /**
   * Keeps a disabled button in the Tab order, `aria-disabled` instead of the native attribute,
   * so it holds focus while it becomes disabled and can host a tooltip that says why.
   */
  focusableWhenDisabled?: boolean | undefined;
  /** What a screen reader hears once it has been pending for a second: "Loading" by default. */
  pendingAnnouncement?: string | undefined;
  /** A press. A promise it returns keeps the button pending until it settles. */
  onClick?: ((event: MouseEvent<HTMLButtonElement>) => unknown) | undefined;
  ref?: Ref<HTMLButtonElement> | undefined;
};

/** How long a wait runs before a screen reader hears of it, as ui-sdk's buttons wait. */
const PENDING_ANNOUNCE_DELAY = 1000;

/**
 * `variant` is how it looks (solid, soft, outline, ghost, or link inside a run of text), `tone`
 * what it means (one of the six, or an app's own), any with any. They reach the element as they are
 * given, as `data-variant`, `data-tone`, `data-size` and `data-rounded`, and one not given writes
 * nothing: what a button looks like then is the CSS's to say, solid, primary and md in the kit's
 * theme (button.css). An app with a look of its own names its values itself (`Variants`).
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
 * disabled one is `aria-disabled` and goes nowhere. Its `data-slot` is `button`, and a
 * `data-slot` passed to it, or by a trigger that renders it, gives way to it.
 */
export function Button({
  variant,
  tone,
  size,
  rounded,
  loading = false,
  disabled = false,
  focusableWhenDisabled = false,
  pendingAnnouncement,
  type,
  render,
  onClick,
  children,
  ...props
}: ButtonProps) {
  // Whether the promise the last press returned still runs.
  const [pressing, setPressing] = useState(false);
  const pending = loading || pressing;

  useEffect(() => {
    if (!pending || pendingAnnouncement === '') {
      return undefined;
    }

    const timer = setTimeout(
      () => announce(pendingAnnouncement ?? 'Loading'),
      PENDING_ANNOUNCE_DELAY,
    );

    return () => clearTimeout(timer);
  }, [pending, pendingAnnouncement]);

  const state: ButtonState = { disabled, pending };
  // A link takes no native `disabled`: it is said disabled, and a press is refused.
  const native = render === undefined;
  const unfocusable = native && disabled && !focusableWhenDisabled;

  const press = (event: MouseEvent<HTMLButtonElement>) => {
    // Refused while disabled or pending: no second submit, and a disabled link goes nowhere.
    if (disabled || pending) {
      event.preventDefault();

      return;
    }

    // A throw goes up as any handler's does; a rejection is reported the same way, uncaught.
    const result = onClick?.(event);

    if (isPromiseLike(result)) {
      setPressing(true);
      result.then(
        () => setPressing(false),
        (failed: unknown) => {
          setPressing(false);
          reportError(failed);
        },
      );
    }
  };

  const content = (current: ButtonState): ReactNode => {
    // Children that are a function of the state are the caller's to lay out.
    if (typeof children === 'function') {
      return children(current);
    }

    return (
      <>
        {current.pending ? <Spinner /> : null}
        {children}
      </>
    );
  };

  return renderElement(
    'button',
    {
      ...props,
      // A button outside a form's submit unless asked; a link takes none.
      type: type ?? (native ? 'button' : undefined),
      disabled: unfocusable ? true : undefined,
      'aria-disabled': (disabled && !unfocusable) || (pending && !disabled) ? 'true' : undefined,
      'aria-busy': pending ? 'true' : undefined,
      'data-disabled': disabled ? '' : undefined,
      'data-pending': pending ? '' : undefined,
      'data-variant': variant,
      'data-tone': tone,
      'data-size': size,
      'data-rounded': rounded,
      'data-slot': 'button',
      onClick: press,
      children: content,
    },
    render,
    state,
  );
}
