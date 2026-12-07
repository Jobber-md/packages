/**
 * The shared looks an app takes for a piece of its own that no part of the kit is: a floating
 * menu on a canvas, a picker of its own, an editable that isn't a field. Join them with `cn`
 * (`@jobber-space/components/utils`), which takes their arrays as they are, the app's classes
 * after them:
 *
 * ```tsx
 * <div className={cn(popupSurface, inPlacePopup, anchoredMotion, 'p-1 [--ui-popup-p:--spacing(1)]')}>
 *   <div className={cn(listItem)}>Rename</div>
 * </div>
 * ```
 *
 * A part the kit has is taken as the part, never drawn with these (`<Button render={…}>`).
 *
 * These names are stable: a rename or a removal is a breaking change. The classes behind them
 * are not: they follow the kit's look, which is why an app takes them instead of copying them.
 * The rest of the kit's recipes (a control's frame and sizes, a gauge's tones, a dialog's frame)
 * stay inside: what they draw is a part an app takes whole.
 */

// A panel over the page, and how it opens.
export {
  anchoredMotion,
  anchoredOutOfFlow,
  backdrop,
  inPlacePopup,
  modalMotion,
  popupArrow,
  popupArrowBorder,
  popupSurface,
} from '#/styles/recipes.js';

// What a list in a popup holds.
export { listGroupLabel, listItem, listSeparator } from '#/styles/recipes.js';

// What anything pressable or typed into shares.
export { controlText, pressable } from '#/styles/recipes.js';
