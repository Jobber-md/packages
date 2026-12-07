import type { ComponentProps, CSSProperties } from 'react';

import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { tableStyles } from './table.styles.js';

const styles = tableStyles();

export interface TableProps
  extends ComponentProps<'table'>, Pick<VariantProps<typeof tableStyles>, 'layout'> {
  /** The rows' room: `md` (the default) or `sm`, dense, for a long list read across. */
  size?: 'sm' | 'md' | undefined;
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
 */
export function Table({ layout, size, maxHeight, className, ...props }: TableProps) {
  return (
    <div
      data-slot="table-container"
      data-scroll-y={maxHeight === undefined ? undefined : ''}
      className={styles.root()}
      style={maxHeight === undefined ? undefined : { maxHeight }}
    >
      <table
        data-slot="table"
        data-layout={layout ?? 'table'}
        data-size={size ?? 'md'}
        className={cn(styles.table({ layout }), className)}
        {...props}
      />
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={cn(styles.header(), className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return <tbody data-slot="table-body" className={cn(styles.body(), className)} {...props} />;
}

export function TableFooter({ className, ...props }: ComponentProps<'tfoot'>) {
  return <tfoot data-slot="table-footer" className={cn(styles.footer(), className)} {...props} />;
}

/** `data-state="selected"` highlights it. */
export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return <tr data-slot="table-row" className={cn(styles.row(), className)} {...props} />;
}

export interface TableHeadProps
  extends ComponentProps<'th'>, Pick<VariantProps<typeof tableStyles>, 'kind'> {}

/** A column heading; pass `scope="col"` (the default here). `kind="check"` / `"menu"` as its cells. */
export function TableHead({ kind, className, scope = 'col', ...props }: TableHeadProps) {
  return (
    <th
      data-slot="table-head"
      data-kind={kind ?? 'default'}
      scope={scope}
      className={cn(styles.head({ kind }), className)}
      {...props}
    />
  );
}

export interface TableCellProps
  extends ComponentProps<'td'>, Pick<VariantProps<typeof tableStyles>, 'kind'> {}

/**
 * What the cell holds: `name` (the row's name; a link inside covers the row),
 * `meta` (a secondary value: a date, a count), `fact` (the main fact a phone
 * shows under the name, as the status), `check` (the row's checkbox), `menu` (its ⋯).
 */
export function TableCell({ kind, className, ...props }: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      data-kind={kind ?? 'default'}
      className={cn(styles.cell({ kind }), className)}
      {...props}
    />
  );
}

export function TableCaption({ className, ...props }: ComponentProps<'caption'>) {
  return (
    <caption data-slot="table-caption" className={cn(styles.caption(), className)} {...props} />
  );
}

/** A border around a table and what belongs to it (the pages under it), the rows clipped to it. */
export function TableFrame({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="table-frame" className={cn(styles.frame(), className)} {...props} />;
}

/** The row at the bottom of a frame: what is shown, the page size and the pages. */
export function TableFrameFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="table-frame-footer"
      className={cn(styles.frameFooter(), className)}
      {...props}
    />
  );
}
