import type { SlotVariant } from '#/variants/variant-of.js';

/** The table's layout, by the app's names: `cards` in the theme is a block per row on a phone. */
export type TableLayout = SlotVariant<'table', 'layout'>;

/** The rows' room, by the app's names: `sm` in the theme is dense, for a long list read across. */
export type TableSize = SlotVariant<'table', 'size'>;

/** What a column's heading stands over, by the app's names; see TableHead. */
export type TableHeadVariant = SlotVariant<'table-head', 'variant'>;

/** What a cell holds, by the app's names; see TableCell. */
export type TableCellVariant = SlotVariant<'table-cell', 'variant'>;
