import {
  anchoredMotion,
  anchoredOutOfFlow,
  inPlacePopup,
  popupDescription,
  popupSurface,
  popupTitle,
  sheetPresentation,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

export const popoverStyles = tv({
  slots: {
    // ui-sdk sets --available-width on the content itself. The date picker's popup is this content too.
    content: [
      popupSurface,
      inPlacePopup,
      anchoredOutOfFlow,
      anchoredMotion,
      // Its padding: --popover-padding where a project sets one, 16px by --density otherwise.
      'max-w-(--available-width) p-(--ui-popup-p) [--ui-popup-p:var(--popover-padding,calc(--spacing(4)*var(--density)))]',
      sheetPresentation,
    ],
    title: popupTitle,
    description: popupDescription,
  },
});
