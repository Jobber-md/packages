import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Loose } from '#/sdk/loose.js';
import type { Extended } from '#/styles/extension.js';
import { tones } from '#/styles/tone.js';
import type { Tone } from '#/styles/tone.js';

/** Each axis's values, for the playground's controls. */
export const badgeVariants = {
  variant: ['subtle', 'solid', 'outline'],
  tone: tones,
  size: ['sm', 'md'],
} as const;

/** How it looks: its tone's tint, filled, or inside a border. */
export type BadgeVariant = (typeof badgeVariants.variant)[number];

/** 20 or 24 px tall, or a size the app added (`ThemeExtensions`). */
export type BadgeSize = Extended<(typeof badgeVariants.size)[number], 'badgeSize'>;

export interface BadgeProps extends Loose<PartProps<'span'>> {
  /** How it looks: subtle (its tone's tint) by default, solid, or outline. */
  variant?: BadgeVariant | undefined;
  /** What it means, and its colours: neutral by default. */
  tone?: Tone | undefined;
  /** 20 or 24 px tall: sm by default. */
  size?: BadgeSize | undefined;
}

/**
 * A count or a word in a tone. No hooks: renders on the server too. `render={<Link … />}` makes
 * it a link. Its look is CSS (badge.css), by `data-variant`, `data-tone` and `data-size`: a
 * `className` of the app's sits above it.
 */
export function Badge({
  variant = 'subtle',
  tone = 'neutral',
  size = 'sm',
  render,
  ...props
}: BadgeProps) {
  return renderElement(
    'span',
    mergeProps({ 'data-slot': 'badge' }, props, {
      'data-variant': variant,
      'data-tone': tone,
      'data-size': size,
    }),
    render,
  );
}
