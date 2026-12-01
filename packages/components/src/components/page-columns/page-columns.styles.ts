import { tv } from '#/utils/tv.js';

/*
 * A page in two columns: the main one and a narrower one beside it (22rem at most), once
 * the content column is 50rem wide (`@columns:`, the shell's content is the container).
 * The content column's width, not the window's: the sidebar takes part of it, so 1024px
 * with the sidebar open is one column and with it collapsed two.
 *
 * Narrower, the columns let go of their blocks (`display: contents`): they stand in one
 * column of the root's grid, main's first, then the side's, in the order of the markup.
 * A block that should come later there takes `order-1` and `@columns:order-none`, as the
 * learning home's courses come after the deadlines and facts on a phone.
 *
 * A column with nothing in it (`:empty`, a Suspense's comment markers don't count) gives its
 * place to the other: a material without contents, a test page with only its terms.
 */
export const pageColumnsStyles = tv({
  slots: {
    root: [
      'grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-section max-md:gap-7',
      '@columns:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)]',
      '@columns:has-[>[data-slot=page-main]:empty]:grid-cols-[minmax(0,1fr)]',
      '@columns:has-[>[data-slot=page-aside]:empty]:grid-cols-[minmax(0,1fr)]',
    ],
    column: [
      'contents @columns:flex @columns:min-w-0 @columns:flex-col @columns:gap-section',
      '@columns:empty:hidden',
    ],
  },
});
