import { anchoredMotion, inPlacePopup, popupSurface } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

export const hoverCardStyles = tv({
  slots: {
    // Rendered in place, next to its link: inPlacePopup sets the page's text back, then ours.
    // ui-sdk sets --available-width on the content itself.
    content: [
      popupSurface,
      inPlacePopup,
      anchoredMotion, // Its padding is a popover's: --popover-padding where a project sets one.
      'w-80 max-w-(--available-width) p-(--ui-popup-p) [--ui-popup-p:var(--popover-padding,calc(--spacing(4)*var(--density)))]',
    ],
  },
});
