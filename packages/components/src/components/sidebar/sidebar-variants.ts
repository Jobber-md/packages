import type { SlotVariant } from '#/variants/variant-of.js';

/*
 * Sidebar's axes, apart from sidebar.tsx: that file is a client module, and a server component
 * (the playground's catalog) gets only a reference from it, not the lists.
 */

/**
 * SidebarProvider's axes that aren't a look, where it stands and whether it folds: an app names no
 * value of its own.
 */
export const sidebarVariants = {
  side: ['start', 'end'],
  collapsible: ['icon', 'none'],
} as const;

/**
 * How the sidebar looks, by the app's names: a raised panel off the page's edges in the theme, or
 * `flush`, against the edge.
 */
export type SidebarVariant = SlotVariant<'sidebar', 'variant'>;

/** The edge of the page it stands at: the writing's start or end. */
export type SidebarSide = (typeof sidebarVariants.side)[number];

/** Whether it folds to its icons from a tablet up (`icon`) or always shows its labels (`none`). */
export type SidebarCollapsible = (typeof sidebarVariants.collapsible)[number];

/**
 * The page beside it, by the app's names: edge to edge in the theme, or `inset`, a framed panel.
 */
export type SidebarInsetVariant = SlotVariant<'sidebar-inset', 'variant'>;
