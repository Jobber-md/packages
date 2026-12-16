import type { Extended } from '#/styles/extension.js';
import { tones } from '#/styles/tone.js';

/** Each axis's values, for the playground's controls. */
export const progressRingVariants = {
  size: ['sm', 'md', 'lg'],
  tone: tones,
} as const;

/** 64, 80 or 96 px across: md by default. */
export type ProgressRingSize = Extended<
  (typeof progressRingVariants.size)[number],
  'progressRingSize'
>;
