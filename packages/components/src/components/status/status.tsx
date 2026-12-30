import type { ComponentProps } from 'react';

import type { Given } from '#/sdk/loose.js';
import type { Tone } from '#/styles/tone.js';
import type { SlotVariant } from '#/variants/variant-of.js';

/** The word's type, and the dot's size, by the app's names. */
export type StatusSize = SlotVariant<'status', 'size'>;

/**
 * How a long label goes on, by the app's names: cut with an ellipsis in the theme, or `wrap`, on
 * the next line.
 */
export type StatusLayout = SlotVariant<'status', 'layout'>;

/**
 * Where a dot stands, by the app's names: in the flow in the theme, or in the `corner` of an icon
 * button.
 */
export type StatusIndicatorLayout = SlotVariant<'status-indicator', 'layout'>;

export interface StatusProps extends ComponentProps<'span'> {
  /** The state's meaning, and its dot's colour: neutral by default. */
  tone?: Given<Tone<'status'>>;
  /** The word's type, and the dot's size. */
  size?: Given<StatusSize>;
  /** A long label: cut with an ellipsis without one, or on the next line (`wrap`). */
  layout?: Given<StatusLayout>;
}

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
 * Its look is CSS (status.css), by the root's and the indicator's `data-*`.
 */
export function Status({ tone, size, layout, ...props }: StatusProps) {
  return (
    <span data-tone={tone} data-size={size} data-layout={layout} {...props} data-slot="status" />
  );
}

export interface StatusIndicatorProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Its colour on its own; inside a Status, the Status's. Neutral by default. */
  tone?: Given<Tone<'status-indicator'>>;
  /** Its size on its own; inside a Status, the Status's. */
  size?: Given<StatusSize>;
  /** In the flow without one, or in the `corner` of an icon button. */
  layout?: Given<StatusIndicatorLayout>;
}

/**
 * The dot. Decorative: the word next to it, or the button's `aria-label` for a corner dot,
 * says the same.
 */
export function StatusIndicator({ tone, size, layout, ...props }: StatusIndicatorProps) {
  return (
    <span
      data-tone={tone}
      data-size={size}
      data-layout={layout}
      aria-hidden
      {...props}
      data-slot="status-indicator"
    />
  );
}
