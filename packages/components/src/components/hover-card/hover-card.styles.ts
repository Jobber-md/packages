import { anchoredMotion, inPlacePopup, popupSurface } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

export const hoverCardStyles = tv({
  slots: {
    // Rendered in place, next to its link: inPlacePopup sets the page's text back, then ours.
    // ui-sdk sets --available-width on the content itself.
    content: [popupSurface, inPlacePopup, anchoredMotion, 'w-80 max-w-(--available-width) p-4'],
  },
});
