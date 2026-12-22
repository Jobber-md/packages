import { tones } from '#/styles/tone.js';
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const codeBlockVariants = {
  tone: tones,
  maxHeight: ['none', 'sm', 'md', 'lg'],
} as const;

/** Where the text stops and scrolls: none (all of it), 9, 16 or 24 rem. */
export type CodeBlockMaxHeight = VariantOf<
  'codeBlock',
  'maxHeight',
  (typeof codeBlockVariants.maxHeight)[number]
>;
