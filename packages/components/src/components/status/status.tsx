import type { ComponentProps } from 'react';

import type { Extended } from '#/styles/extension.js';
import { tones } from '#/styles/tone.js';
import type { Tone } from '#/styles/tone.js';
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const statusVariants = {
  tone: tones,
  size: ['sm', 'md', 'lg'],
  overflow: ['truncate', 'wrap'],
  placement: ['inline', 'corner'],
} as const;

/** The word's type, and the dot's size. */
export type StatusSize = VariantOf<
  'status',
  'size',
  Extended<(typeof statusVariants.size)[number], 'statusSize'>
>;

/** A long label: cut with an ellipsis or on the next line. */
export type StatusOverflow = VariantOf<
  'status',
  'overflow',
  (typeof statusVariants.overflow)[number]
>;

/** A dot in the flow, or in the corner of an icon button. */
export type StatusPlacement = VariantOf<
  'status',
  'placement',
  (typeof statusVariants.placement)[number]
>;

export interface StatusProps extends ComponentProps<'span'> {
  /** The state's meaning, and its dot's colour: neutral by default. */
  tone?: Tone | undefined;
  /** The word's type, and the dot's size: md by default. */
  size?: StatusSize | undefined;
  /** A long label: cut with an ellipsis (the default) or on the next line. */
  overflow?: StatusOverflow | undefined;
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
 * <StatusIndicator tone="primary" placement="corner" />
 * ```
 *
 * Its look is CSS (status.css), by the root's and the indicator's `data-*`.
 */
export function Status({ tone, size, overflow, ...props }: StatusProps) {
  return (
    <span
      data-slot="status"
      data-tone={tone}
      data-size={size}
      data-overflow={overflow}
      {...props}
    />
  );
}

export interface StatusIndicatorProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Its colour on its own; inside a Status, the Status's. Neutral by default. */
  tone?: Tone | undefined;
  /** Its size on its own; inside a Status, the Status's. md by default. */
  size?: StatusSize | undefined;
  /** In the flow (the default), or in the corner of an icon button. */
  placement?: StatusPlacement | undefined;
}

/**
 * The dot. Decorative: the word next to it, or the button's `aria-label` for a corner dot,
 * says the same.
 */
export function StatusIndicator({ tone, size, placement, ...props }: StatusIndicatorProps) {
  return (
    <span
      data-slot="status-indicator"
      data-tone={tone}
      data-size={size}
      data-placement={placement}
      aria-hidden
      {...props}
    />
  );
}
