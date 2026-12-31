import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

export interface StatusProps extends ComponentProps<'span'>, Look<'status'> {}

/**
 * A record's state as a dot and a word, for tables and lists. The word is the root's
 * children, next to its indicator; no hooks, so server components render it:
 *
 * ```tsx
 * <Status tone="success"><StatusIndicator />Published</Status>
 * ```
 *
 * The indicator takes `tone` and `size` from the Status around it. On its own (a row's
 * urgency, the corner of an icon button) it takes them itself:
 *
 * ```tsx
 * <StatusIndicator tone="primary" layout="corner" />
 * ```
 *
 * Its look is the app's CSS, by the root's and the indicator's `data-*`.
 */
export function Status(props: StatusProps) {
  return <span {...withLook('status', props)} data-slot="status" />;
}

export interface StatusIndicatorProps
  extends Omit<ComponentProps<'span'>, 'children'>, Omit<Look<'status-indicator'>, 'size'> {
  /** As its Status is: the sizes are that one's. */
  size?: Look<'status'>['size'];
}

/**
 * The dot. Decorative: the word next to it, or the button's `aria-label` for a corner dot,
 * says the same.
 */
export function StatusIndicator(props: StatusIndicatorProps) {
  return <span aria-hidden {...withLook('status-indicator', props)} data-slot="status-indicator" />;
}
