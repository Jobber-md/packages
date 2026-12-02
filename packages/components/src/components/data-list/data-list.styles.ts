import { tv } from '#/utils/tv.js';

/**
 * Labelled values (a person's department, a test's terms, an audit entry's fields), as
 * Chakra UI's Data List. The root carries `orientation` and `size` as `data-*`, and the
 * parts read them through `group-data-*`, so the variant is given once, on the root, and
 * every part stays a server component.
 *
 * - vertical: each label above its value, the pairs in a column;
 * - horizontal: the label beside its value. The root is a two-column grid and each item
 *   its subgrid, so the values line up after the longest label.
 *
 * The variants style the root only (`styles.root({ orientation, size })`); the other slots
 * are the same in every list. The root's own layout (gaps, a row or a grid of pairs) is
 * plain classes: a className on the root changes it. An item's layout and gap come from the root (one attribute more),
 * so a className on an item does not change them.
 */
export const dataListStyles = tv({
  slots: {
    root: 'group/data-list min-w-0',
    // One pair: a column in a vertical list, a row of the root's grid in a horizontal one.
    item: [
      'min-w-0',
      'group-data-[orientation=vertical]/data-list:flex group-data-[orientation=vertical]/data-list:flex-col',
      'group-data-[orientation=horizontal]/data-list:col-span-full group-data-[orientation=horizontal]/data-list:grid group-data-[orientation=horizontal]/data-list:grid-cols-subgrid group-data-[orientation=horizontal]/data-list:items-baseline',
      // Between the label and the value in a vertical list; one row in a horizontal one, so no effect.
      'group-data-[size=lg]/data-list:gap-y-1 group-data-[size=md]/data-list:gap-y-1 group-data-[size=sm]/data-list:gap-y-0.5',
    ],
    label: 'text-neutral-muted',
    value: 'min-w-0 text-neutral',
  },
  variants: {
    orientation: {
      vertical: { root: 'flex flex-col' },
      horizontal: { root: 'grid grid-cols-[auto_minmax(0,1fr)]' },
    },
    size: {
      sm: { root: 'text-xs' },
      md: { root: 'text-sm' },
      lg: { root: 'text-md' },
    },
  },
  compoundVariants: [
    { orientation: 'vertical', size: 'sm', class: { root: 'gap-2' } },
    { orientation: 'vertical', size: 'md', class: { root: 'gap-3' } },
    { orientation: 'vertical', size: 'lg', class: { root: 'gap-4' } },
    { orientation: 'horizontal', size: 'sm', class: { root: 'gap-x-3 gap-y-1.5' } },
    { orientation: 'horizontal', size: 'md', class: { root: 'gap-x-4 gap-y-2' } },
    { orientation: 'horizontal', size: 'lg', class: { root: 'gap-x-6 gap-y-2.5' } },
  ],
  defaultVariants: { orientation: 'vertical', size: 'md' },
});
