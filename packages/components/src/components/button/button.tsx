'use client';

import * as Sdk from '@ui-sdk/react/button';
import type { ComponentProps } from 'react';

import { Spinner } from '#/components/spinner/spinner.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { buttonStyles } from './button.styles.js';

type SdkButtonProps = ComponentProps<typeof Sdk.Button>;

export type ButtonProps = Loose<SdkButtonProps> &
  VariantProps<typeof buttonStyles> & {
    /**
     * The spinner it shows while pending, in place of a leading icon; `false` where the children
     * show the wait themselves (`data-show="idle"` / `"pending"`).
     */
    spinner?: boolean | undefined;
  };

/**
 * `variant` is how it looks (solid, outline, ghost), `tone` what it means
 * (primary, neutral, danger), any with any; solid and primary by default.
 *
 * On ui-sdk. An `onClick` that returns a promise makes the button pending until it settles:
 * `aria-busy`, `data-pending`, presses ignored meanwhile (no double submit), and after a
 * second a screen reader hears `pendingAnnouncement`, ui-sdk's "Loading" by default; a spinner
 * stands before the label meanwhile, in place of a leading icon (`spinner={false}`: none). A
 * handler that should not hold the button (it opens something and resolves later) is passed
 * as `() => void handler()`. What a press throws or rejects with is reported as uncaught
 * (sdk/reporting-failures.ts).
 *
 * A link through `render={<Link href={…} />}`: ui-sdk tells by the element, no `nativeButton`.
 * Its `data-slot` is ui-sdk's, `button`, for IconButton too, and a `data-slot` passed to it,
 * or by a trigger that renders it, gives way to it.
 */
export function Button({
  variant,
  tone,
  size,
  spinner = true,
  className,
  onClick,
  children,
  ...props
}: ButtonProps) {
  return (
    <Sdk.Button
      {...defined(props)}
      className={mergeClass(buttonStyles({ variant, tone, size }), className)}
      {...(onClick && { onClick: reportingFailures(onClick) })}
    >
      {/* Children that are a function of a part's state are the caller's to lay out. */}
      {spinner && typeof children !== 'function'
        ? (state) => (
            <>
              {state.pending ? <Spinner /> : null}
              {children}
            </>
          )
        : children}
    </Sdk.Button>
  );
}
