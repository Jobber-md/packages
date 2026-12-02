import { tv } from '#/utils/tv.js';

/**
 * A record's state in a row: a dot in the state's colour and the
 * word in the text's own colour, so colour is never the only carrier of meaning.
 *
 * The root carries `tone` and `size` as `data-*`, and an indicator inside reads them
 * through `group-data-*`, so the variant is given once, on the root, and both parts stay
 * server components. The root's classes outweigh the indicator's own (one attribute
 * more), so a tone on an indicator inside a Status changes nothing.
 *
 * The word is the root's text, not an element, so the root is a block of inline flow
 * rather than a flex row: that is what lets a long label truncate, or wrap after the dot.
 */
export const statusStyles = tv({
  base: 'group/status inline-block max-w-full min-w-0 align-bottom text-neutral',
  variants: {
    size: {
      sm: 'text-xs',
      md: 'text-sm',
      lg: 'text-md',
    },
    // A long label: cut with an ellipsis, or on the next line in a table that must fit a
    // narrow box (a truncated word keeps its whole width in a table's column).
    overflow: {
      truncate: 'truncate',
      wrap: 'whitespace-normal',
    },
  },
  defaultVariants: { size: 'md', overflow: 'truncate' },
});

/** The colour of the dot per tone: it reads the state's text colour (`bg-current` under `text-*`). */
const toneInStatus = [
  'group-data-[tone=neutral]/status:text-neutral-subtle',
  'group-data-[tone=primary]/status:text-primary',
  'group-data-[tone=success]/status:text-success',
  'group-data-[tone=warning]/status:text-warning',
  'group-data-[tone=danger]/status:text-danger',
  'group-data-[tone=info]/status:text-info',
];

/** The dot and its distance to the word per size, inside a Status, in the word's line. */
const sizeInStatus = [
  'group-data-[slot=status]/status:relative group-data-[slot=status]/status:-top-px group-data-[slot=status]/status:align-middle',
  'group-data-[size=sm]/status:me-1.5 group-data-[size=sm]/status:size-1.5',
  'group-data-[size=md]/status:me-2 group-data-[size=md]/status:size-1.75',
  'group-data-[size=lg]/status:me-2 group-data-[size=lg]/status:size-2',
];

export const statusIndicatorStyles = tv({
  base: ['inline-block shrink-0 rounded-full bg-current', toneInStatus, sizeInStatus],
  variants: {
    tone: {
      neutral: 'text-neutral-subtle',
      primary: 'text-primary',
      success: 'text-success',
      warning: 'text-warning',
      danger: 'text-danger',
      info: 'text-info',
    },
    size: {
      sm: 'size-1.5',
      md: 'size-1.75',
      lg: 'size-2',
    },
    placement: {
      // In a Status, in a flex row of its own, or wherever its parent puts it.
      inline: '',
      // The corner of an icon button (`relative`), cut out of the page by a ring of its colour.
      corner: 'pointer-events-none absolute end-1 top-1 border border-surface',
    },
  },
  defaultVariants: { tone: 'neutral', size: 'md', placement: 'inline' },
});
