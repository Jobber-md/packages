import type { ComponentProps } from 'react';

import { tones } from '#/styles/tone.js';
import type { Tone } from '#/styles/tone.js';

/** The kit's looks; an app adds its own in CSS (`[data-slot='icon-tile'][data-variant='…']`). */
export type IconTileVariant = 'outline' | 'soft' | 'solid' | (string & {});

/** Each axis's values, for the playground's controls. */
export const iconTileVariants = {
  variant: ['outline', 'soft', 'solid'],
  tone: tones,
  size: ['xs', 'sm', 'md', 'lg', 'xl'],
  radius: ['md', 'full'],
} as const;

export interface IconTileProps extends ComponentProps<'span'> {
  /** How it looks: outline by default, soft (a tint of its colour) or solid. */
  variant?: IconTileVariant | undefined;
  /** What it means, and its colours: neutral by default. */
  tone?: Tone | undefined;
  /** 24 to 56 px: md (40) by default. */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | undefined;
  /** A square's corners (`md`, the default) or a circle. */
  radius?: 'md' | 'full' | undefined;
}

/** An icon in a tile, in a tone. Its look is CSS (icon-tile.css), by its `data-*`. */
export function IconTile({
  variant = 'outline',
  tone = 'neutral',
  size = 'md',
  radius = 'md',
  ...props
}: IconTileProps) {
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
