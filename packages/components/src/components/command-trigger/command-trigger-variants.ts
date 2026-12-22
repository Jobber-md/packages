/*
 * Its axes, apart from command-trigger.tsx: that file is a client module, and a server component
 * (the playground's catalog) gets only a reference from it, not the lists.
 */

import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const commandTriggerVariants = {
  variant: ['raised', 'outline'],
} as const;

/** `raised` (the default) on a grey page or in the sidebar, `outline` in a white bar. */
export type CommandTriggerVariant = VariantOf<
  'commandTrigger',
  'variant',
  (typeof commandTriggerVariants.variant)[number]
>;
