import type { VariantOf } from '#/variants/variant-of.js';

/*
 * Sidebar's axes, apart from sidebar.tsx: that file is a client module, and a server component
 * (the playground's catalog) gets only a reference from it, not the lists. `variant` goes on
 * Sidebar, `side` and `collapsible` on SidebarProvider, `insetVariant` is SidebarInset's `variant`.
 */

/** Each axis's values, for the playground's controls. */
export const sidebarVariants = {
  variant: ['floating', 'flush'],
  side: ['start', 'end'],
  collapsible: ['icon', 'none'],
  insetVariant: ['flush', 'inset'],
} as const;

/** How the sidebar looks: a framed, raised panel off the page's edges, or against the edge. */
export type SidebarVariant = VariantOf<
  'sidebar',
  'variant',
  (typeof sidebarVariants.variant)[number]
>;

/** The edge of the page it stands at: the writing's start or end. */
export type SidebarSide = (typeof sidebarVariants.side)[number];

/** Whether it folds to its icons from a tablet up (`icon`) or always shows its labels (`none`). */
export type SidebarCollapsible = (typeof sidebarVariants.collapsible)[number];

/** The page beside it: edge to edge on the page's colour, or a framed panel of the surface's. */
export type SidebarInsetVariant = VariantOf<
  'sidebar',
  'insetVariant',
  (typeof sidebarVariants.insetVariant)[number]
>;
