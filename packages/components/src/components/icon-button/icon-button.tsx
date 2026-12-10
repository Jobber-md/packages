'use client';

import { Button as SdkButton } from '@ui-sdk/react/button';
import type { ComponentProps } from 'react';

import { Spinner } from '#/components/spinner/spinner.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { withSlot } from '#/sdk/with-slot.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { iconButtonStyles } from './icon-button.styles.js';

type SdkButtonProps = ComponentProps<typeof SdkButton>;

export type IconButtonProps = Loose<SdkButtonProps> &
  VariantProps<typeof iconButtonStyles> & {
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
  variant,
  tone,
  size,
  rounded,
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
      className={mergeClass(iconButtonStyles({ variant, tone, size, rounded }), className)}
      {...(onClick && { onClick: reportingFailures(onClick) })}
    >
      {/* While pending, a spinner in place of the icon; a function child lays itself out. */}
      {typeof children === 'function'
        ? children
        : (state) => (state.pending ? <Spinner /> : children)}
    </SdkButton>
  );
}
