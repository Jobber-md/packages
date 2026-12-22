import type { ComponentProps } from 'react';

import type { Extended } from '#/styles/extension.js';
import { tones } from '#/styles/tone.js';
import type { Tone } from '#/styles/tone.js';
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const iconTileVariants = {
  variant: ['outline', 'soft', 'solid'],
  tone: tones,
  size: ['xs', 'sm', 'md', 'lg', 'xl'],
  radius: ['md', 'full'],
} as const;

/** How it looks: inside a border, a tint of its colour, or filled. */
export type IconTileVariant = VariantOf<
  'iconTile',
  'variant',
  (typeof iconTileVariants.variant)[number]
>;

/** 24 to 56 px. */
export type IconTileSize = VariantOf<
  'iconTile',
  'size',
  Extended<(typeof iconTileVariants.size)[number], 'iconTileSize'>
>;

/** A square's corners or a circle. */
export type IconTileRadius = VariantOf<
  'iconTile',
  'radius',
  (typeof iconTileVariants.radius)[number]
>;

export interface IconTileProps extends ComponentProps<'span'> {
  /** How it looks: outline by default, soft (a tint of its colour) or solid. */
  variant?: IconTileVariant | undefined;
  /** What it means, and its colours: neutral by default. */
  tone?: Tone | undefined;
  /** 24 to 56 px: md (40) by default. */
  size?: IconTileSize | undefined;
  /** A square's corners (`md`, the default) or a circle. */
  radius?: IconTileRadius | undefined;
}

/** An icon in a tile, in a tone. Its look is CSS (icon-tile.css), by its `data-*`. */
export function IconTile({ variant, tone, size, radius, ...props }: IconTileProps) {
  return (
    <span
      data-slot="icon-tile"
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-radius={radius}
      {...props}
    />
  );
}
