import type { Extended } from '#/styles/extension.js';

import type { inputVariants } from './input-variants.js';

/**
 * A control's or a field box's size: sm, md (the default), lg or xl, or one the app added
 * (`ThemeExtensions`).
 */
export type ControlSize = Extended<(typeof inputVariants.size)[number], 'inputSize'>;
