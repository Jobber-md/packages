import { inPlacePopup } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * The prototype's `.side-tip`: the inverse surface (dark on a light page, light on a
 * dark one), a small radius, label type, no shadow.
 */
export const tooltipStyles = tv({
  slots: {
    // Rendered in place, next to its trigger: inPlacePopup sets the page's text back, then
    // ours. ui-sdk sets --available-width on the content itself.
    // Grows out of the trigger at --transition-duration-fast. Once one tooltip is open, the next ones open
    // with no delay and ui-sdk sets data-instant: they appear at once, so moving along a
    // toolbar feels fast. Reduced motion: the durations are 0.
    content: [
      inPlacePopup,
      // 18rem at most, so a sentence (why a button can't run) wraps instead of running on.
      'max-w-[min(18rem,var(--available-width))] origin-(--transform-origin) rounded-sm bg-surface-inverse px-2 py-1 text-xs font-medium text-pretty text-inverse',
      'transition-[opacity,scale] duration-fast ease-out data-instant:transition-none',
      'data-ending-style:opacity-0 data-starting-style:opacity-0',
      'motion-safe:data-ending-style:scale-97 motion-safe:data-starting-style:scale-97',
    ],
  },
});
