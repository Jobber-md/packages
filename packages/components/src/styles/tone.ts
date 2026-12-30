import type { SlotVariant } from '#/variants/variant-of.js';

/** The kit theme's tones, in the order the playground offers them. */
export const tones = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

/**
 * What a part means, and so its colours (styles/tones.css), by its `data-slot`: one of the tones the
 * app names for it, else of the app's for every part.
 */
export type Tone<Slot extends string> = SlotVariant<Slot, 'tone'>;
