import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { iconTileStyles } from './icon-tile.styles.js';

export interface IconTileProps
  extends ComponentProps<'span'>, VariantProps<typeof iconTileStyles> {}

export function IconTile({ className, variant, size, radius, tone, ...props }: IconTileProps) {
  return (
    <span
      data-slot="icon-tile"
      className={cn(iconTileStyles({ variant, size, radius, tone }), className)}
      {...props}
    />
  );
}
