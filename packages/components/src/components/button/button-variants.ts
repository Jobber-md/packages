import type { SlotVariant } from '#/variants/variant-of.js';

/** How it looks, by the app's names; the slot's own look without one. */
export type ButtonVariant = SlotVariant<'button', 'variant'>;

/** How large it is, by the app's names. */
export type ButtonSize = SlotVariant<'button', 'size'>;

/** What it means, by the app's names: its own tones, or the ones for every part. */
export type ButtonTone = SlotVariant<'button', 'tone'>;
