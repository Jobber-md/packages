import type { ComponentProps } from 'react';

import type { Given } from '#/sdk/loose.js';
import type { Tone } from '#/styles/tone.js';
import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * How it looks, by the app's names: inside a border in the theme, `soft`, a tint of its colour, or
 * `solid`.
 */
export type IconTileVariant = SlotVariant<'icon-tile', 'variant'>;

/** How large it is, by the app's names: 24 to 56 px in the theme. */
export type IconTileSize = SlotVariant<'icon-tile', 'size'>;

export interface IconTileProps extends ComponentProps<'span'> {
  /** How it looks: in a border without one, soft (a tint of its colour) or solid. */
  variant?: Given<IconTileVariant>;
  /** What it means, and its colours: neutral by default. */
  tone?: Given<Tone<'icon-tile'>>;
  /** 24 to 56 px: md (40) by default. */
  size?: Given<IconTileSize>;
}

/** An icon in a tile, in a tone. Its look is CSS (icon-tile.css), by its `data-*`. */
export function IconTile({ variant, tone, size, ...props }: IconTileProps) {
  return (
    <span
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      {...props}
      data-slot="icon-tile"
    />
  );
}
