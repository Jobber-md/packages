import type { Extended } from '#/styles/extension.js';

/** The kit's tones, in the order the playground offers them. */
export const tones = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

/**
 * What a part means, and so its colours (styles/tones.css): one of the kit's six, or one the app
 * added (`ThemeExtensions`).
 */
export type Tone = Extended<(typeof tones)[number], 'tone'>;
