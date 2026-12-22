import type { VariantOf } from '#/variants/variant-of.js';

import type { inputVariants } from './input-variants.js';

/** An Input's size: sm, md (as without one), lg or xl. */
export type ControlSize = VariantOf<'input', 'size', (typeof inputVariants.size)[number]>;
