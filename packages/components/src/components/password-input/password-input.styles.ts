import { iconButtonStyles } from '#/components/icon-button/icon-button.styles.js';
import { control } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * The input is a text input's frame, with room at the end for the toggle: a ghost icon
 * button inside the frame, centred on it. The toggle is 28px, not an icon button's `sm`
 * (as tall as a small control): inside the 36px field it keeps 4px around it.
 */
export const passwordInputStyles = tv({
  slots: {
    root: 'relative w-full min-w-0',
    control: [control, 'pe-10'],
    toggle: [
      iconButtonStyles({ size: 'sm' }),
      'absolute inset-y-0 end-1 my-auto size-7 [&_svg]:size-icon-md',
    ],
    // Under the input while Caps Lock is on and it has focus (the root's `data-capslock`).
    capsLock: 'hidden text-sm text-warning [[data-capslock]~&]:block',
  },
});
