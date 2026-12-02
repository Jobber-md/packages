import {
  anchoredMotion,
  inPlacePopup,
  popupDescription,
  popupSurface,
  popupTitle,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * A product tour's step: the popover's surface beside the element it points at, the page
 * dimmed around that element. On a phone the step is a card along the bottom instead.
 * Between steps (`data-moving`) the popover glides to its new place and height and the
 * highlight follows, at the theme's slow duration; the text fades in. With reduced motion
 * the durations are 0: the step changes at once.
 */
export const tourStyles = tv({
  slots: {
    // ui-sdk shows it in the top layer, above its own spotlight, and sets --available-width on it.
    popup: [
      popupSurface,
      inPlacePopup,
      anchoredMotion,
      // Its padding is a popover's: --popover-padding where a project sets one.
      'flex w-84 max-w-(--available-width) flex-col gap-4 p-(--ui-popup-p) [--ui-popup-p:var(--popover-padding,calc(--spacing(4)*var(--density)))]',
      // ui-sdk places it with an inline `inset` (top and left), which glides between steps;
      // only then, so that it keeps up with its element when the page scrolls.
      'data-moving:transition-[inset,opacity,scale,height] data-moving:duration-slow data-moving:ease-out',
      // A card (a phone): the whole width less the page's gutters, and no arrow.
      'data-[layout=card]:w-[calc(100vw-2rem)] data-[layout=card]:max-w-none',
    ],
    /*
     * The whole screen dimmed, square to its edges whatever the element's shape; the hole
     * over the element is its clip-path. Clicks pass through it, except on a modal step.
     * Above the page; the step, in the top layer, is above it.
     */
    spotlight: [
      'pointer-events-none fixed inset-0 z-50 bg-backdrop',
      'transition-opacity duration-normal ease-out data-hidden:opacity-0 starting:opacity-0',
      'data-modal:pointer-events-auto',
    ],
    // The focus colour round the hole; `rounded-lg` is the least a hole is rounded.
    ring: 'absolute top-0 left-0 rounded-lg outline-2 outline-offset-2 outline-focus outline-solid',
    // While the popover grows to a longer text, the text is cut, not the footer.
    header: 'flex min-h-0 flex-col gap-1 overflow-hidden',
    // A new step's text fades in where the last one was.
    text: 'contents *:transition-opacity *:duration-normal *:ease-out *:starting:opacity-0',
    progress: 'text-xs font-medium text-neutral-subtle tabular-nums',
    title: popupTitle,
    description: popupDescription,
    // Skip on the start, back and next on the end; on the popover's bottom edge as it resizes.
    footer: 'mt-auto flex items-center gap-2',
    actions: 'ms-auto flex items-center gap-2',
  },
});
