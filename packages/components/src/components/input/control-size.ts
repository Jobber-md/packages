import type { Extended } from '#/styles/extension.js';
import type { VariantOf } from '#/variants/variant-of.js';

import type { inputVariants } from './input-variants.js';

/** An Input's size: sm, md (as without one), lg or xl, or one the app added (`ThemeExtensions`). */
export type ControlSize = VariantOf<
  'input',
  'size',
  Extended<(typeof inputVariants.size)[number], 'inputSize'>
>;
