import { tv } from '#/utils/tv.js';

/*
 * A page's heading block. A grid: the text in the first column, the actions
 * beside it spanning every row; on a phone the actions drop under the text.
 * The title keeps at least 16rem beside them: more actions than fit wrap.
 *
 * `layout="stacked"`, for a page with many actions (the material editor): they
 * stay under the text until the header itself is 80rem wide, which a title
 * beside five buttons needs. The header's width, not the screen's: the sidebar
 * takes part of it. The actions read the layout from the root's `data-layout`.
 *
 * `appearance="brand"`: the strip in the company's colour as a page's own
 * header (the knowledge base, the help): the brand's glow in its corner, the title a step
 * smaller and the text on the brand; a body under the title holds its search and chips. The
 * glow is a layer of its own (`before:`), so no merge of classes drops it beside the colour.
 * The parts read the appearance from the root's `data-appearance`.
 */
export const pageHeaderStyles = tv({
  slots: {
    root: 'group/page-header grid grid-cols-1 items-start gap-y-1',
    meta: 'col-start-1 mb-1 flex flex-wrap items-center gap-2 text-sm text-neutral-muted',
    // The design has one page title, h1; `size` stays for callers and future use.
    title: [
      'col-start-1 text-heading-1 text-balance break-words text-neutral',
      'group-data-[appearance=brand]/page-header:text-heading-3 group-data-[appearance=brand]/page-header:text-on-brand',
      'md:group-data-[appearance=brand]/page-header:text-heading-2',
    ],
    description: [
      'col-start-1 mt-1 max-w-measure text-md text-pretty text-neutral-muted',
      'group-data-[appearance=brand]/page-header:mt-0 group-data-[appearance=brand]/page-header:max-w-none',
      'group-data-[appearance=brand]/page-header:text-sm group-data-[appearance=brand]/page-header:text-on-brand',
    ],
    // What goes under the text on the brand's strip: its search, its chips.
    body: 'col-span-full mt-2 flex min-w-0 flex-col gap-3 md:mt-3 md:gap-4',
    actions: [
      'mt-3 flex flex-wrap items-center gap-2',
      'sm:group-data-[layout=inline]/page-header:col-start-2 sm:group-data-[layout=inline]/page-header:row-span-full sm:group-data-[layout=inline]/page-header:row-start-1',
      'sm:group-data-[layout=inline]/page-header:mt-0 sm:group-data-[layout=inline]/page-header:justify-end',
      'group-data-[layout=stacked]/page-header:col-span-full',
      '@7xl/page-header:group-data-[layout=stacked]/page-header:col-span-1 @7xl/page-header:group-data-[layout=stacked]/page-header:col-start-2',
      '@7xl/page-header:group-data-[layout=stacked]/page-header:row-span-full @7xl/page-header:group-data-[layout=stacked]/page-header:row-start-1',
      '@7xl/page-header:group-data-[layout=stacked]/page-header:ms-4 @7xl/page-header:group-data-[layout=stacked]/page-header:mt-0 @7xl/page-header:group-data-[layout=stacked]/page-header:justify-end',
    ],
  },
  variants: {
    size: { md: {}, lg: {} },
    appearance: {
      plain: {},
      brand: {
        root: [
          'relative isolate rounded-xl bg-surface-brand px-4 py-4 text-on-brand md:px-8 md:py-6',
          'before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-brand-glow',
        ],
      },
    },
    layout: {
      inline: { root: 'gap-x-4 sm:grid-cols-[minmax(min(100%,16rem),1fr)_auto]' },
      // The second column has no width until the actions move into it.
      stacked: { root: '@container/page-header grid-cols-[minmax(0,1fr)_auto]' },
    },
  },
  defaultVariants: { size: 'md', layout: 'inline', appearance: 'plain' },
});
