import type { ComponentProps, CSSProperties } from 'react';

import type { TableCellKind, TableLayout, TableSize } from './table-variants.js';

export interface TableProps extends ComponentProps<'table'> {
  /** Its shape on a phone: a table (the default), or a block per row (`cards`). */
  layout?: TableLayout | undefined;
  /** The rows' room: `md` (the default) or `sm`, dense, for a long list read across. */
  size?: TableSize | undefined;
  /**
   * How tall the table may grow (`24rem`, `60vh`): past it the body scrolls under its head,
   * which stays in view. Without it the page scrolls the table.
   */
  maxHeight?: CSSProperties['maxHeight'] | undefined;
}

/**
 * `layout="cards"` for a management list: on a phone the rows become blocks (see the cells' `kind`).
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
 * Its look is CSS (table.css), by the table's `data-layout` and `data-size` and the cells'
 * `data-kind`.
 */
export function Table({ layout = 'table', size = 'md', maxHeight, ...props }: TableProps) {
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
  return <tr data-slot="table-row" {...props} />;
}

export interface TableHeadProps extends ComponentProps<'th'> {
  /** `check` or `menu` for the column of checkboxes or of ⋯, as its cells. */
  kind?: TableCellKind | undefined;
}

/** A column heading; pass `scope="col"` (the default here). `kind="check"` / `"menu"` as its cells. */
export function TableHead({ kind = 'default', scope = 'col', ...props }: TableHeadProps) {
  return <th data-slot="table-head" data-kind={kind} scope={scope} {...props} />;
}

export interface TableCellProps extends ComponentProps<'td'> {
  /** What it holds: default by default. */
  kind?: TableCellKind | undefined;
}

/**
 * What the cell holds: `name` (the row's name; a link inside covers the row),
 * `meta` (a secondary value: a date, a count), `fact` (the main fact a phone
 * shows under the name, as the status), `check` (the row's checkbox), `menu` (its ⋯).
 */
export function TableCell({ kind = 'default', ...props }: TableCellProps) {
  return <td data-slot="table-cell" data-kind={kind} {...props} />;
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
