import type { ComponentProps, CSSProperties } from 'react';

import type { Given } from '#/sdk/loose.js';

import type {
  TableCellVariant,
  TableHeadVariant,
  TableLayout,
  TableSize,
} from './table-variants.js';

export interface TableProps extends ComponentProps<'table'> {
  /** How it is laid out, by the app's names: say, `cards`, a block per row on a phone. */
  layout?: Given<TableLayout>;
  /** The rows' room, by the app's names. */
  size?: Given<TableSize>;
  /**
   * How tall the table may grow (`24rem`, `60vh`): past it the body scrolls under its head,
   * which stays in view. Without it the page scrolls the table.
   */
  maxHeight?: CSSProperties['maxHeight'] | undefined;
}

/**
 * `layout="cards"` for a management list: on a phone the rows become blocks (see the cells' `variant`).
 *
 * A data table, part by part: plain HTML table elements, styled. No hooks, so
 * server components render it; rows come from mapping the data at the call site.
 *
 * ```tsx
 * <Table>
 *   <TableHeader><TableRow><TableHead>…</TableHead></TableRow></TableHeader>
 *   <TableBody><TableRow><TableCell>…</TableCell></TableRow></TableBody>
 * </Table>
 * ```
 *
 * Table is the scroll container and the <table> inside it; its props go to
 * the <table>. In a list, put it in a frame with the pages under it:
 *
 * ```tsx
 * <TableFrame>
 *   <Table>…</Table>
 *   <TableFrameFooter><ListPagination … /></TableFrameFooter>
 * </TableFrame>
 * ```
 *
 * Its look is the app's CSS, by the table's `data-layout` and `data-size` and the cells'
 * `data-variant`.
 */
export function Table({ layout, size, maxHeight, ...props }: TableProps) {
  return (
    <div
      data-slot="table-container"
      data-scroll-y={maxHeight === undefined ? undefined : ''}
      style={maxHeight === undefined ? undefined : { maxHeight }}
    >
      <table data-slot="table" data-layout={layout} data-size={size} {...props} />
    </div>
  );
}

export function TableHeader(props: ComponentProps<'thead'>) {
  return <thead data-slot="table-header" {...props} />;
}

export function TableBody(props: ComponentProps<'tbody'>) {
  return <tbody data-slot="table-body" {...props} />;
}

export function TableFooter(props: ComponentProps<'tfoot'>) {
  return <tfoot data-slot="table-footer" {...props} />;
}

/** `data-state="selected"` highlights it. */
export function TableRow(props: ComponentProps<'tr'>) {
  return <tr {...props} data-slot="table-row" />;
}

export interface TableHeadProps extends ComponentProps<'th'> {
  /** `check` or `menu` for the column of checkboxes or of ⋯, as its cells. */
  variant?: Given<TableHeadVariant>;
}

/** A column heading; pass `scope="col"` (the default here). `variant="check"` / `"menu"` as its cells. */
export function TableHead({ variant, scope = 'col', ...props }: TableHeadProps) {
  return <th data-slot="table-head" data-variant={variant} scope={scope} {...props} />;
}

export interface TableCellProps extends ComponentProps<'td'> {
  /** What it holds, by the app's names: text without one. */
  variant?: Given<TableCellVariant>;
}

/**
 * What the cell holds is its `variant`, by the app's names, so its CSS lays a cell out by what is in
 * it: say, the row's `name`, a `check` for its checkbox, a `menu` for its ⋯.
 */
export function TableCell({ variant, ...props }: TableCellProps) {
  return <td data-slot="table-cell" data-variant={variant} {...props} />;
}

export function TableCaption(props: ComponentProps<'caption'>) {
  return <caption data-slot="table-caption" {...props} />;
}

/** A border around a table and what belongs to it (the pages under it), the rows clipped to it. */
export function TableFrame(props: ComponentProps<'div'>) {
  return <div data-slot="table-frame" {...props} />;
}

/** The row at the bottom of a frame: what is shown, the page size and the pages. */
export function TableFrameFooter(props: ComponentProps<'div'>) {
  return <div data-slot="table-frame-footer" {...props} />;
}
