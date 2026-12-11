import type { inputVariants } from './input-variants.js';

/** A control's or a field box's size: sm, md (the default), lg or xl. */
export type ControlSize = (typeof inputVariants.size)[number];
