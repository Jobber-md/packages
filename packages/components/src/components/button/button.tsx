'use client';

import * as Sdk from '@ui-sdk/react/button';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { buttonStyles } from './button.styles.js';

/*
 * On ui-sdk. An `onClick` that returns a promise makes the button pending until it settles:
 * `aria-busy`, `data-pending`, presses ignored meanwhile (no double submit), and after a
 * second a screen reader hears `pendingAnnouncement`, ui-sdk's "Loading" by default. A
 * handler that should not hold the button (it opens something and resolves later) is passed
 * as `() => void handler()`. What a press throws or rejects with is reported as uncaught
 * (sdk/reporting-failures.ts).
 *
 * A link through `render={<Link href={…} />}`: ui-sdk tells by the element, no `nativeButton`.
 * Its `data-slot` is ui-sdk's, `button`, for IconButton too, and a `data-slot` passed to it,
 * or by a trigger that renders it, gives way to it.
 */

type SdkButtonProps = ComponentProps<typeof Sdk.Button>;

export type ButtonProps = Loose<SdkButtonProps> & VariantProps<typeof buttonStyles>;

/**
 * `variant` is how it looks (solid, outline, ghost), `tone` what it means
 * (primary, neutral, danger), any with any; solid and primary by default.
 */
export function Button({ variant, tone, size, className, onClick, ...props }: ButtonProps) {
  return (
    <Sdk.Button
      {...defined(props)}
      className={mergeClass(buttonStyles({ variant, tone, size }), className)}
      {...(onClick && { onClick: reportingFailures(onClick) })}
    />
  );
}
