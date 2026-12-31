import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

/**
 * Work in progress, decorative: the text beside it, or the button's state, says what is happening.
 * An empty `<svg>`, so whatever sizes the icons beside it sizes it too; its look is the app's CSS,
 * the arc as well as its turning, and a drawing of one's own goes inside it.
 */
export function Spinner(props: ComponentProps<'svg'> & Look<'spinner'>) {
  return (
    <svg data-slot="spinner" width="24" height="24" aria-hidden {...withLook('spinner', props)} />
  );
}
