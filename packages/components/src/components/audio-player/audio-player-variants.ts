import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * How it looks, by the app's names: a card of its own in the theme, or `bare`, inside another (a
 * message's bubble).
 */
export type AudioPlayerVariant = SlotVariant<'audio-player', 'variant'>;
