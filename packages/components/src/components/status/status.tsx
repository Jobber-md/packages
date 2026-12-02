import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { statusIndicatorStyles, statusStyles } from './status.styles.js';

type StatusTone = NonNullable<VariantProps<typeof statusIndicatorStyles>['tone']>;

export interface StatusProps extends ComponentProps<'span'>, VariantProps<typeof statusStyles> {
  tone?: StatusTone | undefined;
}

/**
 * A record's state as a dot and a word, for tables and lists. The word is the root's
 * children, next to its indicator; no hooks, so server components render it:
 *
 * ```tsx
 * <Status tone="success"><StatusIndicator />{t('published')}</Status>
 * ```
 *
 * The indicator takes `tone` and `size` from the Status around it. On its own (a row's
 * urgency, the corner of an icon button) it takes them itself:
 *
 * ```tsx
 * <StatusIndicator tone="primary" placement="corner" />
 * ```
 */
export function Status({
  tone = 'neutral',
  size = 'md',
  overflow,
  className,
  ...props
}: StatusProps) {
  return (
    <span
      data-slot="status"
      data-tone={tone}
      data-size={size}
      className={cn(statusStyles({ size, overflow }), className)}
      {...props}
    />
  );
}

export interface StatusIndicatorProps
  extends Omit<ComponentProps<'span'>, 'children'>, VariantProps<typeof statusIndicatorStyles> {}

/**
 * The dot. Decorative: the word next to it, or the button's `aria-label` for a corner dot,
 * says the same.
 */
export function StatusIndicator({
  tone,
  size,
  placement,
  className,
  ...props
}: StatusIndicatorProps) {
  return (
    <span
      data-slot="status-indicator"
      aria-hidden
      className={cn(statusIndicatorStyles({ tone, size, placement }), className)}
      {...props}
    />
  );
}
