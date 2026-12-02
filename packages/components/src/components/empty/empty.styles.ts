import { tv } from '#/utils/tv.js';

/**
 * The root's variants (on Empty), one look per kind of "nothing to show":
 * - size: `section` for anything inside a page, `page` for the page's own message (404, 403,
 *   an error, a sign-in page's "link gone"), taller and with the page's heading;
 * - layout: `centered` (an icon on top) for a page or a list with nothing, `inline` for a
 *   block of a page with nothing: one line of text, an action at the end, no icon;
 * - appearance: `muted` frames it in a dashed, tinted box, for content that has no frame of its
 *   own (a grid of cards, a feed, a block of a page). Never a white panel: that look is Card's;
 * - fill: in place of a page's whole content, the box takes the rest of the page's height, as a
 *   list's TableFrame does.
 * The root sets them as data-size / data-layout and the parts follow through
 * `group-data-*`, so the variant is given once, on the root.
 */
export const emptyStyles = tv({
  slots: {
    root: [
      'group/empty flex flex-col items-center justify-center gap-3 text-center',
      // What a project may set: --empty-padding, both sides of every size and layout (by
      // --density otherwise: 40px by 24px, 32px by 16px on a phone).
      'px-(--ui-empty-px) py-(--ui-empty-py)',
      '[--ui-empty-px:var(--empty-padding,calc(--spacing(6)*var(--density)))] max-sm:[--ui-empty-px:var(--empty-padding,calc(--spacing(4)*var(--density)))]',
      '[--ui-empty-py:var(--empty-padding,calc(--spacing(10)*var(--density)))] max-sm:[--ui-empty-py:var(--empty-padding,calc(--spacing(8)*var(--density)))]',
    ],
    code: 'font-mono text-sm font-medium text-neutral-subtle',
    header: [
      'flex max-w-measure flex-col items-center gap-1',
      'group-data-[size=page]/empty:gap-2',
      'group-data-[layout=inline]/empty:max-w-none group-data-[layout=inline]/empty:min-w-0 group-data-[layout=inline]/empty:flex-1 group-data-[layout=inline]/empty:items-start group-data-[layout=inline]/empty:gap-0.5',
    ],
    title: [
      // As the prototype's empty list: the section type, the description in body text.
      'text-lg font-semibold text-neutral',
      'group-data-[layout=inline]/empty:text-md group-data-[layout=inline]/empty:font-medium group-data-[size=page]/empty:text-heading-2',
    ],
    description: 'text-md text-neutral-muted',
    actions: [
      'flex flex-wrap items-center justify-center gap-2',
      'mt-2 group-data-[layout=inline]/empty:mt-0 group-data-[layout=inline]/empty:justify-end',
    ],
  },
  variants: {
    size: {
      section: {},
      page: {
        root: [
          'min-h-full flex-1',
          '[--ui-empty-py:var(--empty-padding,calc(--spacing(16)*var(--density)))] max-sm:[--ui-empty-py:var(--empty-padding,calc(--spacing(16)*var(--density)))]',
        ],
      },
    },
    layout: {
      centered: {},
      // One line in place of a block of a page: the text, an action at the end.
      inline: {
        root: [
          'flex-row justify-start text-left max-sm:flex-wrap',
          '[--ui-empty-px:var(--empty-padding,calc(--spacing(4)*var(--density)))] max-sm:[--ui-empty-px:var(--empty-padding,calc(--spacing(4)*var(--density)))]',
          '[--ui-empty-py:var(--empty-padding,calc(--spacing(3)*var(--density)))] max-sm:[--ui-empty-py:var(--empty-padding,calc(--spacing(3)*var(--density)))]',
        ],
      },
    },
    appearance: {
      plain: {},
      // Its radius: --empty-radius where a project sets one, --radius-lg otherwise.
      muted: {
        root: [
          'border border-dashed border-neutral bg-surface-muted',
          'rounded-(--ui-empty-r) [--ui-empty-r:var(--empty-radius,theme(--radius-lg))]',
        ],
      },
    },
    // In place of a page's whole content: takes the rest of the page's height, as a list's
    // TableFrame does, so every empty page has its message in the same place.
    fill: {
      true: { root: 'min-h-80 flex-1' },
      false: {},
    },
  },
  defaultVariants: {
    size: 'section',
    layout: 'centered',
    appearance: 'plain',
    fill: false,
  },
});
