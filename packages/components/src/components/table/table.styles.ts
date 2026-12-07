import { tv } from '#/utils/tv.js';

/*
 * `layout="cards"` (a list of things to manage): below 48rem the table drops
 * its head and each row becomes a block: the checkbox, the
 * name with the row's main fact under it, the ⋯ at the end. Cells say what they
 * hold with `kind`; on a phone only `check`, `name`, `fact` and `menu` show.
 */
const cards = [
  'max-md:block max-md:[&_tbody]:block max-md:[&_thead]:hidden',
  'max-md:[&_tr]:grid max-md:[&_tr]:grid-cols-[auto_minmax(0,1fr)_auto] max-md:[&_tr]:items-start max-md:[&_tr]:gap-x-3 max-md:[&_tr]:gap-y-1 max-md:[&_tr]:px-3 max-md:[&_tr]:py-3',
  // Important: the frame's first and last cells keep their room on a desktop.
  'max-md:[&_td]:block max-md:[&_td]:h-auto! max-md:[&_td]:p-0!',
  'max-md:[&_td:not([data-kind=check],[data-kind=name],[data-kind=fact],[data-kind=menu])]:hidden',
  'max-md:[&_td[data-kind=check]]:col-start-1 max-md:[&_td[data-kind=check]]:row-span-2 max-md:[&_td[data-kind=check]]:w-auto! max-md:[&_td[data-kind=check]]:pt-0.5',
  'max-md:[&_td[data-kind=menu]]:w-auto!',
  'max-md:[&_td[data-kind=name]]:col-start-2 max-md:[&_td[data-kind=fact]]:col-start-2',
  'max-md:[&_td[data-kind=menu]]:col-start-3 max-md:[&_td[data-kind=menu]]:row-span-2 max-md:[&_td[data-kind=menu]]:row-start-1 max-md:[&_td[data-kind=menu]]:-mt-1.5',
  'max-md:[&_td[data-kind=name]>a]:line-clamp-3',
];

export const tableStyles = tv({
  slots: {
    // Scrolls sideways on narrow screens instead of squeezing the columns; the edge with
    // more to see fades (under a sticky first column: `[--scroll-fade-start-size:0px]` around).
    root: [
      'relative w-full scroll-fade-x overflow-x-auto',
      // With a height (`maxHeight`): it scrolls down too, its head staying in view.
      'data-scroll-y:overflow-y-auto data-scroll-y:overscroll-contain',
    ],
    table: 'group/table w-full caption-bottom border-collapse text-md',
    // The head sits on the quiet band; only the body's rows are picked out on hover.
    header: 'bg-surface-muted [&_tr]:border-b [&_tr]:border-neutral [&_tr]:hover:bg-transparent',
    body: '[&_tr:last-child]:border-0',
    footer: 'border-t border-neutral bg-surface-muted font-medium [&>tr]:last:border-b-0',
    // Hover only tints: rows are read many times a day, so no motion. `relative`: a
    // name's link covers the row (see `name`).
    row: [
      'relative border-b border-neutral transition-colors duration-fast ease-out hover:bg-neutral-subtle-hover',
      'data-[state=selected]:bg-primary-subtle data-[state=selected]:hover:bg-primary-subtle-hover',
    ],
    // Column headings: the label type, muted, on one line.
    head: [
      'h-10 px-3 text-start align-middle text-sm font-medium whitespace-nowrap text-neutral-muted',
      '[&:has([role=checkbox])]:w-11',
      // Dense (`size="sm"`): 32px; held at the top while the body scrolls under it, on its band
      // with its line (a sticky cell leaves the row's border behind).
      'group-data-[size=sm]/table:h-8',
      'in-data-scroll-y:sticky in-data-scroll-y:top-0 in-data-scroll-y:z-2 in-data-scroll-y:bg-surface-muted',
      'in-data-scroll-y:[box-shadow:inset_0_-1px_0_var(--border-neutral)]',
    ],
    cell: [
      'px-3 py-3 align-middle text-neutral [&:has([role=checkbox])]:w-11',
      // Dense: 6px over and under, the type a step smaller, for a long list read across.
      'group-data-[size=sm]/table:py-1.5 group-data-[size=sm]/table:text-sm',
    ],
    caption: 'mt-3 text-sm text-neutral-muted',
    // A table in a frame: one border with the theme's roundness, the head's band
    // and the rows clipped to it, the outer columns a step further from the edge.
    // Rows and the head are 56px (a 32px ⋯ and 12px around it).
    frame: [
      'flex flex-col overflow-hidden border border-neutral bg-surface',
      // What a project may set: --table-radius (--radius-lg otherwise) and --table-padding,
      // the outer columns' and the footer's room from the frame's edge (16px by --density
      // otherwise).
      'rounded-(--ui-table-r) [--ui-table-r:var(--table-radius,theme(--radius-lg))]',
      // Under a list's bar the frame fills the page; its footer stays at the bottom, an empty state in the middle.
      'has-[>[data-slot=empty]]:flex-1 [&>[data-slot=empty]]:flex-1 [&>[data-slot=table-frame-footer]]:mt-auto [[data-slot=list-bar]~&]:flex-1',
      '[--ui-table-p:var(--table-padding,calc(--spacing(4)*var(--density)))]',
      '[&_:is(th,td):first-child]:ps-(--ui-table-p) [&_:is(th,td):last-child]:pe-(--ui-table-p)',
      '[&_td]:h-14 [&_th]:h-14',
      // A dense table's rows in the frame: 40px.
      '[&:has(table[data-size=sm])_td]:h-10 [&:has(table[data-size=sm])_th]:h-10',
    ],
    // The row under the table inside the frame: where you are, the page size, the pages.
    frameFooter: [
      'flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-neutral py-2',
      // The frame's room (--table-padding), a step less on a phone.
      'px-(--ui-table-p) max-md:px-[var(--table-padding,calc(--spacing(3)*var(--density)))]',
      'text-sm text-neutral-muted',
    ],
  },
  variants: {
    layout: {
      table: {},
      cards: { table: cards },
    },
    // What a cell holds: the row's name, a secondary value, or anything else.
    // In a list: the checkbox, the row's main fact (a phone shows it under the
    // name) and the ⋯ at the end. The checkbox and the ⋯ sit above the name's
    // link, which covers the rest of the row.
    kind: {
      default: {},
      name: {
        cell: [
          'text-md font-medium text-neutral',
          '[&>a]:line-clamp-2 [&>a]:rounded-sm [&>a]:text-neutral [&>a]:underline-offset-4 [&>a]:hover:underline',
          '[&>a]:after:absolute [&>a]:after:inset-0',
          '[&>a]:focus-ring',
        ],
      },
      meta: { cell: 'text-sm text-neutral-muted' },
      fact: { cell: 'text-sm text-neutral' },
      check: { cell: 'relative z-1 w-11 pe-0', head: 'w-11 pe-0' },
      menu: { cell: 'relative z-1 w-12 ps-0 text-end', head: 'w-12 ps-0' },
    },
  },
  defaultVariants: { layout: 'table', kind: 'default' },
});
