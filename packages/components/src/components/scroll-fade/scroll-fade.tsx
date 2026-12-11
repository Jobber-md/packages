import type { ComponentProps } from 'react';

import type { ScrollFadeOrientation } from './scroll-fade-variants.js';

export interface ScrollFadeProps extends ComponentProps<'div'> {
  /** The axis it scrolls along: horizontal by default. */
  orientation?: ScrollFadeOrientation | undefined;
}

/**
 * A scrolling box whose edges fade where there is more to see: a bar of tabs on a phone, a
 * wide table, a capped list. CSS only (a scroll-driven mask), so it renders on the server and
 * costs nothing while it scrolls; without `animation-timeline` in the browser it just
 * scrolls. `orientation`: `horizontal` (the default) or `vertical`, the latter capped by the
 * caller (`max-h-56`). A frame (a border, a background) goes on an element around it: the
 * fade masks the box's own border too.
 *
 * ```tsx
 * <ScrollFade>
 *   <TabsList aria-label="Sections">…</TabsList>
 * </ScrollFade>
 * ```
 *
 * Its look is CSS (scroll-fade.css), by `data-orientation`.
 */
export function ScrollFade({ orientation = 'horizontal', ...props }: ScrollFadeProps) {
  return <div data-slot="scroll-fade" data-orientation={orientation} {...props} />;
}
