import { tv } from '#/utils/tv.js';

/**
 * A list of rows: what is in it (a test, a material, a person) at the start, its title and a
 * line of facts beside it, a badge or an action at the end. The root's `appearance` reaches the
 * rows as `data-appearance` (server parts, AGENTS.md).
 */
export const rowListStyles = tv({
  slots: {
    root: 'group/row-list flex min-w-0 flex-col',
    row: [
      'group/row relative flex min-w-0 items-center gap-3 text-md text-neutral',
      'rounded-md px-2 py-2',
      'group-data-[appearance=divided]/row-list:rounded-none group-data-[appearance=divided]/row-list:px-4 group-data-[appearance=divided]/row-list:py-3',
      // A row that opens a page: its title's LinkOverlayLink covers it, the rest stays pressable.
      'has-data-[slot=link-overlay-link]:transition-colors has-data-[slot=link-overlay-link]:duration-fast',
      'has-data-[slot=link-overlay-link]:hover:bg-neutral-subtle-hover',
      // Its focus ring follows the row's corners: rounded on a card, square between rules.
      '[&_[data-slot=link-overlay-link]]:after:rounded-md',
      'group-data-[appearance=divided]/row-list:[&_[data-slot=link-overlay-link]]:after:rounded-none',
      '[&_:is(a[href],button,input,select,textarea,label,[role=button]):not([data-slot=link-overlay-link])]:relative',
      '[&_:is(a[href],button,input,select,textarea,label,[role=button]):not([data-slot=link-overlay-link])]:z-1',
    ],
    media: 'flex shrink-0 items-center',
    body: 'flex min-w-0 flex-1 flex-col gap-0.5',
    title: 'line-clamp-2 text-md font-medium wrap-anywhere text-neutral',
    meta: 'flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-muted',
    end: 'flex shrink-0 items-center gap-2',
  },
  variants: {
    /**
     * `plain` (the default): rows on a card's own padding, each one's hover reaching a little
     * past the text (the list bleeds by its rows' inset). `divided`: rules between the rows,
     * padded to the edge of a flush card or a TableFrame.
     */
    appearance: {
      plain: { root: '-mx-2' },
      divided: { root: 'divide-y divide-neutral' },
    },
  },
  defaultVariants: { appearance: 'plain' },
});
