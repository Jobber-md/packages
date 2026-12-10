'use client';

import * as Sdk from '@ui-sdk/react/button';
import type { ComponentProps } from 'react';

import { Spinner } from '#/components/spinner/spinner.js';
import { useHeldPending } from '#/sdk/held-pending.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { tones } from '#/styles/tone.js';
import type { Tone } from '#/styles/tone.js';

type SdkButtonProps = ComponentProps<typeof Sdk.Button>;

/** The kit's looks; an app adds its own in CSS (utilities/button.css says how). */
export type ButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost' | 'link' | (string & {});

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

/** Each axis's values, for the playground's controls. */
export const buttonVariants = {
  variant: ['solid', 'soft', 'outline', 'ghost', 'link'],
  tone: tones,
  size: ['sm', 'md', 'lg', 'xl'],
} as const;

export type ButtonProps = Loose<SdkButtonProps> & {
  /** How it looks: solid by default. */
  variant?: ButtonVariant | undefined;
  /** What it means, and its colours: primary by default. */
  tone?: Tone | undefined;
  /** 32, 36, 40 or 44 px tall: md by default. */
  size?: ButtonSize | undefined;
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
 * They reach the element as `data-variant`, `data-tone` and `data-size`, and its look is CSS
 * (button.css), so a `className` of the app's sits above it, no merging.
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
    <Sdk.Button
      {...defined(props)}
      {...pending.attributes}
      pendingAnnouncement={pending.pendingAnnouncement}
      onClick={pending.onClick}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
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
    </Sdk.Button>
  );
}
