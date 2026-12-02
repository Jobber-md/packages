import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { scrollFadeStyles } from './scroll-fade.styles.js';

export interface ScrollFadeProps
  extends ComponentProps<'div'>, VariantProps<typeof scrollFadeStyles> {}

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
 */
export function ScrollFade({ orientation, className, ...props }: ScrollFadeProps) {
  return (
    <div
      data-slot="scroll-fade"
      data-orientation={orientation ?? 'horizontal'}
      className={cn(scrollFadeStyles({ orientation }), className)}
      {...props}
    />
  );
}
