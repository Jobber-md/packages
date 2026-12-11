/*
 * Tabs's axes, apart from tabs.tsx: that file is a client module, and a server component (a page,
 * the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const tabsVariants = {
  variant: ['segmented', 'line'],
  size: ['sm', 'md'],
} as const;

export type TabsVariant = (typeof tabsVariants.variant)[number];

export type TabsSize = (typeof tabsVariants.size)[number];
