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
  collapsible: ['icon', 'none', 'pages'],
} as const;

/** The edge of the page it stands at: the writing's start or end. */
export type SidebarSide = (typeof sidebarVariants.side)[number];

/**
 * Whether it folds to its icons from a tablet up (`icon`), always shows its labels (`none`), or is a
 * rail of icons with a column of pages beside it, which hides whole (`pages`).
 */
export type SidebarCollapsible = (typeof sidebarVariants.collapsible)[number];
