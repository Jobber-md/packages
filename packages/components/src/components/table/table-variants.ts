import type { Extended } from '#/styles/extension.js';

/** Each axis's values, for the playground's controls. */
export const tableVariants = {
  layout: ['table', 'cards'],
  size: ['md', 'sm'],
  kind: ['default', 'name', 'meta', 'fact', 'check', 'menu'],
} as const;

/** The table's shape on a phone: a table (the default), or a block per row (`cards`). */
export type TableLayout = (typeof tableVariants.layout)[number];

/**
 * The rows' room: `md` (the default) or `sm`, dense, for a long list read across, or a size the app
 * added (`ThemeExtensions`).
 */
export type TableSize = Extended<(typeof tableVariants.size)[number], 'tableSize'>;

/** What a cell holds; see TableCell. */
export type TableCellKind = (typeof tableVariants.kind)[number];
