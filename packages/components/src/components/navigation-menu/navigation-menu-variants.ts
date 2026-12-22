import type { VariantOf } from '#/variants/variant-of.js';

/*
 * NavigationMenu's axes, apart from navigation-menu.tsx: that file is a client module, and a
 * server component (a page, the playground's catalog) gets only a reference from it, not the
 * lists.
 */

/** Each axis's values, for the playground's controls. */
export const navigationMenuVariants = {
  variant: ['default', 'bar'],
} as const;

/** A trigger's or a link's look: `default`, or `bar`, the links of an app's top bar. */
export type NavigationMenuVariant = VariantOf<
  'navigationMenu',
  'variant',
  (typeof navigationMenuVariants.variant)[number]
>;
