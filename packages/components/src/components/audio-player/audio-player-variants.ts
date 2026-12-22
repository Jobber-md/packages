import type { VariantOf } from '#/variants/variant-of.js';

/*
 * AudioPlayer's axes, apart from audio-player.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const audioPlayerVariants = {
  size: ['full', 'compact'],
  variant: ['card', 'bare'],
} as const;

/**
 * `full`: the waveform over the controls; `compact`: play, the waveform and the time in a row. It
 * says which parts the player has, not only how they look, so an app can't name its own.
 */
export type AudioPlayerSize = (typeof audioPlayerVariants.size)[number];

/** `card`: a card of its own; `bare`: inside another (a message's bubble). */
export type AudioPlayerVariant = VariantOf<
  'audioPlayer',
  'variant',
  (typeof audioPlayerVariants.variant)[number]
>;
