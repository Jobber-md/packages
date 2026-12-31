import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

export interface IconTileProps extends ComponentProps<'span'>, Look<'icon-tile'> {}

/** An icon in a tile, in a tone. Its look is the app's CSS, by its `data-*`. */
export function IconTile(props: IconTileProps) {
  return <span {...withLook('icon-tile', props)} data-slot="icon-tile" />;
}
