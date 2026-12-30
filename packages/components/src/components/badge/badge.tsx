import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Given, Loose } from '#/sdk/loose.js';
import type { Tone } from '#/styles/tone.js';
import type { SlotVariant } from '#/variants/variant-of.js';

/** How it looks, by the app's names: its tone's tint in the theme, `solid`, or an `outline`. */
export type BadgeVariant = SlotVariant<'badge', 'variant'>;

/** How tall it is, by the app's names. */
export type BadgeSize = SlotVariant<'badge', 'size'>;

export interface BadgeProps extends Loose<PartProps<'span'>> {
  /** How it looks: its tone's tint without one, solid, or outline. */
  variant?: Given<BadgeVariant>;
  /** What it means, and its colours: neutral by default. */
  tone?: Given<Tone<'badge'>>;
  /** 20 px tall without one, or 24 (`md`). */
  size?: Given<BadgeSize>;
}

/**
 * A count or a word in a tone. No hooks: renders on the server too. `render={<Link … />}` makes
 * it a link. Its look is CSS (badge.css), by `data-variant`, `data-tone` and `data-size`: a
 * `className` of the app's sits above it.
 */
export function Badge({ variant, tone, size, render, ...props }: BadgeProps) {
  return renderElement(
    'span',
    // The badge's own last, also when it is given none: drawn as another part's element, it
    // doesn't take that part's variant.
    {
      ...mergeProps(props, { 'data-slot': 'badge' }),
      'data-variant': variant,
      'data-tone': tone,
      'data-size': size,
    },
    render,
  );
}
