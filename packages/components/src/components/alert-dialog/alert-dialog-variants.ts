import type { ToneOf, VariantOf } from '#/variants/variant-of.js';

/*
 * AlertDialog's axes, apart from alert-dialog.tsx: that file is a client module, and a server
 * component (a page, the playground's catalog) gets only a reference from it, not the lists.
 */

/** The kit theme's values of each axis, for the playground's controls. */
export const alertDialogVariants = {
  size: ['sm', 'md'],
} as const;

/** How wide it may grow: sm 24rem, its answers side by side; md 32rem. */
export type AlertDialogSize = VariantOf<
  'alertDialog',
  'size',
  (typeof alertDialogVariants.size)[number]
>;

/** What the agreeing answer means: an ordinary step, or one that takes something away. */
export type AlertDialogActionTone = ToneOf<'primary' | 'danger'>;
