import type { Extended } from '#/styles/extension.js';
import type { VariantOf } from '#/variants/variant-of.js';

/*
 * Tabs's axes, apart from tabs.tsx: that file is a client module, and a server component (a page,
 * the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const tabsVariants = {
  variant: ['segmented', 'line'],
  size: ['sm', 'md'],
} as const;

export type TabsVariant = VariantOf<'tabs', 'variant', (typeof tabsVariants.variant)[number]>;

/** The tabs' height and type, or a size the app added (`ThemeExtensions`). */
export type TabsSize = VariantOf<
  'tabs',
  'size',
  Extended<(typeof tabsVariants.size)[number], 'tabsSize'>
>;
