import type { Extended } from '#/styles/extension.js';
import type { ToneOf } from '#/variants/variant-of.js';

/** The kit's tones, in the order the playground offers them. */
export const tones = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

/**
 * What a part means, and so its colours (styles/tones.css): one of the kit's six, or one the app
 * added (`ThemeExtensions`), or one of the app's own set (`Variants`).
 */
export type Tone = ToneOf<Extended<(typeof tones)[number], 'tone'>>;
