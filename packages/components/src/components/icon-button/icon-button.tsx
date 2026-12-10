'use client';

import { Button as SdkButton } from '@ui-sdk/react/button';
import type { ComponentProps } from 'react';

import { Spinner } from '#/components/spinner/spinner.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { withSlot } from '#/sdk/with-slot.js';
import { tones } from '#/styles/tone.js';
import type { Tone } from '#/styles/tone.js';

type SdkButtonProps = ComponentProps<typeof SdkButton>;

/** A text button's looks but `link`; an app adds its own in CSS (utilities/button.css says how). */
export type IconButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost' | (string & {});

/** Each axis's values, for the playground's controls. */
export const iconButtonVariants = {
  variant: ['solid', 'soft', 'outline', 'ghost'],
  tone: tones,
  size: ['sm', 'md', 'lg', 'xl'],
  rounded: ['md', 'full'],
} as const;

export type IconButtonProps = Loose<SdkButtonProps> & {
  /** How it looks: ghost by default. */
  variant?: IconButtonVariant | undefined;
  /** What it means, and its colours: neutral by default. */
  tone?: Tone | undefined;
  /** A square as tall as a text button of that size: md by default. */
  size?: 'sm' | 'md' | 'lg' | 'xl' | undefined;
  /** A text button's corners (`md`, the default) or round. */
  rounded?: 'md' | 'full' | undefined;
  /** It has no text, so this is all a screen reader gets. */
  'aria-label': string;
};

/**
 * A button with only an icon inside, on ui-sdk's Button like `Button` (pending on a
 * promise), with a `data-slot` of its own, `icon-button`; a link through `render={<Link href="…" />}`, a
 * trigger through its own `render={<IconButton aria-label="…" />}`. Something new behind it is
 * a corner StatusIndicator among its children:
 *
 *   <IconButton aria-label="Notifications, 3 unread">
 *     <BellIcon aria-hidden />
 *     <StatusIndicator tone="primary" placement="corner" />
 *   </IconButton>
 */
export function IconButton({
  variant = 'ghost',
  tone = 'neutral',
  size = 'md',
  rounded = 'md',
  className,
  onClick,
  render,
  children,
  ...props
}: IconButtonProps) {
  return (
    <SdkButton
      {...defined(props)}
      // ui-sdk's slot is `button`, Button's too: the element takes ours (sdk/with-slot.ts).
      render={withSlot('icon-button', 'button', render)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-rounded={rounded}
      {...(className !== undefined && { className })}
      {...(onClick && { onClick: reportingFailures(onClick) })}
    >
      {/* While pending, a spinner in place of the icon; a function child lays itself out. */}
      {typeof children === 'function'
        ? children
        : (state) => (state.pending ? <Spinner /> : children)}
    </SdkButton>
  );
}
