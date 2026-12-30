import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * How wide it may grow, by the app's names: `sm` in the theme is 24rem, its answers side by side.
 */
export type AlertDialogSize = SlotVariant<'alert-dialog-content', 'size'>;

/**
 * What the agreeing answer means, by the app's names: an ordinary step, or one that takes something
 * away.
 */
export type AlertDialogActionTone = SlotVariant<'alert-dialog-action', 'tone'>;
